/**
 * Pure logic for the UI pattern audit (Step 2 of plans/2026-12-15-ui-component-library-plan.md).
 *
 * `collect-patterns.mjs` reads the files and git state, then calls `collectPatterns` here.
 * Everything in this module is deterministic: same input text in, same JSON out.
 * It uses the TypeScript compiler API (already a dev dependency) to parse JSX, so strings
 * inside JSX text, comments and imports are never mistaken for class strings.
 *
 * Only erasable TypeScript syntax is used, so Node can run this file directly.
 */
import ts from "typescript";

/** Where a class string was found. */
export type SiteContext = "className" | "constant";

/** One occurrence of a class string in app code. */
export interface ClassSite {
  file: string;
  line: number;
  /** JSX element the className is on; for constants, the JSX element of a class-like prop, else null. */
  tag: string | null;
  /** Identifier, property or prop name the string is assigned to (constants only). */
  name: string | null;
  context: SiteContext;
  /** What the source says, whitespace-collapsed: a class string, or the expression text when dynamic. */
  display: string;
  /** Class string used to render a specimen: static parts plus the first branch of each condition. */
  specimen: string;
  /** All string fragments that can end up in the class list (union of all branches). */
  fragments: string[];
  dynamic: boolean;
  /** Static attributes that help classify: role, type, component, aria-current, aria-selected. */
  attrs: Record<string, string>;
  /** Nearest JSX ancestor tags, innermost first (max 4). */
  ancestors: string[];
  /** If className={IDENT} was resolved through a string constant, the constant's name. */
  via: string | null;
  /** First JSX text inside the element (trimmed, max 60 chars), used to spot empty states. */
  text: string | null;
}

/** One JSX element occurrence (recorded for every element, with or without className). */
export interface ElementSite {
  file: string;
  line: number;
  tag: string;
  hasClassName: boolean;
}

export const ROLES = [
  "button",
  "field",
  "badge",
  "panel",
  "page-header",
  "section-heading",
  "alert",
  "empty-state",
  "tabs-nav",
  "table",
  "modal-popover",
  "skeleton-spinner",
  "progress",
  "link",
  "icon",
  "divider",
  "unstyled",
  "layout",
  "text",
  "other",
] as const;
export type Role = (typeof ROLES)[number];

const LOADER_TAGS = new Set([
  "ThreeDots",
  "Oval",
  "TailSpin",
  "RotatingLines",
  "Puff",
  "Bars",
  "MutatingDots",
  "Circles",
  "Grid",
  "Hearts",
  "Rings",
  "Watch",
  "BallTriangle",
  "Audio",
  "ColorRing",
  "Dna",
  "InfinitySpin",
]);
const OVERLAY_TAGS = new Set(["Modal", "ReactModal", "SlidingPane", "SlidingPanel", "FocusTrap", "Drawer"]);
const FIELD_TAGS = new Set([
  "input",
  "select",
  "textarea",
  "label",
  "option",
  "fieldset",
  "Field",
  "Select",
  "AsyncPaginate",
  "AsyncSelectPaginate",
  "TextareaAutosize",
  "Textarea",
  "Input",
]);
const TABLE_TAGS = new Set(["table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup"]);
const PANEL_TAGS = new Set([
  "div",
  "section",
  "article",
  "aside",
  "li",
  "ul",
  "details",
  "summary",
  "main",
  "form",
  "header",
  "footer",
  "dl",
  "figure",
  "Card",
]);
const LINK_TAGS = new Set(["a", "Link", "NavLink"]);
const HEADING_TAGS = new Set(["h2", "h3", "h4", "h5", "h6"]);

/** Tailwind utility prefixes (base token, variants stripped) used to decide if a bare string is a class list. */
const UTILITY_PREFIX = new RegExp(
  "^-?(" +
    [
      "bg",
      "text",
      "border",
      "rounded",
      "p[xytblrse]?",
      "m[xytblrse]?",
      "w",
      "h",
      "min-w",
      "max-w",
      "min-h",
      "max-h",
      "size",
      "flex",
      "grid",
      "gap",
      "space",
      "items",
      "justify",
      "self",
      "content",
      "place",
      "font",
      "leading",
      "tracking",
      "shadow",
      "ring",
      "outline",
      "opacity",
      "z",
      "top",
      "left",
      "right",
      "bottom",
      "inset",
      "start",
      "end",
      "translate",
      "rotate",
      "scale",
      "transition",
      "duration",
      "ease",
      "delay",
      "animate",
      "cursor",
      "overflow",
      "whitespace",
      "truncate",
      "line-clamp",
      "divide",
      "col",
      "row",
      "order",
      "object",
      "aspect",
      "underline",
      "uppercase",
      "lowercase",
      "capitalize",
      "italic",
      "block",
      "inline",
      "hidden",
      "relative",
      "absolute",
      "fixed",
      "sticky",
      "static",
      "container",
      "sr-only",
      "pointer-events",
      "select",
      "appearance",
      "fill",
      "stroke",
      "icon",
      "from",
      "via",
      "to",
      "shrink",
      "grow",
      "basis",
      "list",
      "align",
      "float",
      "decoration",
      "break",
      "table",
      "accent",
      "caret",
      "blur",
      "backdrop",
      "columns",
      "visible",
      "invisible",
      "contents",
      "wrap",
      "tabular-nums",
      "antialiased",
      "peer",
      "group",
      "drop-shadow",
      "filter",
      "isolate",
      "box",
      "clip",
      "resize",
      "scroll",
      "snap",
      "touch",
      "will-change",
      "indent",
      "underline-offset",
    ].join("|") +
    ")(-|$|\\[)",
);

/** Split a class token into its variant prefixes and base utility (`dark:hover:bg-x` → [["dark","hover"], "bg-x"]). */
export function splitVariants(token: string): { variants: string[]; base: string } {
  const parts: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of token) {
    if (ch === "[" || ch === "(") depth++;
    if (ch === "]" || ch === ")") depth--;
    if (ch === ":" && depth === 0) {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  let base = cur;
  if (base.startsWith("!")) base = base.slice(1);
  if (base.endsWith("!")) base = base.slice(0, -1);
  return { variants: parts, base };
}

/** Whitespace-split tokens of a class string, ignoring template placeholders. */
export function tokensOf(classes: string): string[] {
  return classes
    .replace(/\$\{…\}/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 0);
}

/**
 * True when a string literal found outside a className attribute is very likely a Tailwind class list:
 * every token is a known utility (after stripping variants) and at least one token has a dash or variant.
 */
export function looksLikeClassList(value: string): boolean {
  const tokens = tokensOf(value);
  if (tokens.length === 0) return false;
  if (tokens.some((t) => /[A-Z"'`=;,{}]/.test(splitVariants(t).base.replace(/\[.*\]/, "")))) return false;
  if (!tokens.every((t) => UTILITY_PREFIX.test(splitVariants(t).base))) return false;
  return tokens.some((t) => t.includes("-") || t.includes(":"));
}

export function normalize(s: string): string {
  return s.replace(/\s+/g, " ").trim();
}

function tagNameOf(node: ts.JsxOpeningElement | ts.JsxSelfClosingElement): string {
  return node.tagName.getText();
}

function lineOf(sf: ts.SourceFile, node: ts.Node): number {
  return sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
}

type StringConsts = Map<string, string>;

/** Static class text a renderer would most plausibly see: static parts plus the first branch of each condition. */
function specimenOf(node: ts.Node, consts: StringConsts): string {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  if (ts.isTemplateExpression(node)) {
    let out = node.head.text;
    for (const span of node.templateSpans) {
      out += specimenOf(span.expression, consts) + span.literal.text;
    }
    return out;
  }
  if (ts.isParenthesizedExpression(node)) return specimenOf(node.expression, consts);
  if (ts.isJsxExpression(node)) return node.expression ? specimenOf(node.expression, consts) : "";
  if (ts.isConditionalExpression(node)) {
    return specimenOf(node.whenTrue, consts) || specimenOf(node.whenFalse, consts);
  }
  if (ts.isBinaryExpression(node)) {
    const op = node.operatorToken.kind;
    if (op === ts.SyntaxKind.AmpersandAmpersandToken) return specimenOf(node.right, consts);
    if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) {
      return specimenOf(node.left, consts) || specimenOf(node.right, consts);
    }
    if (op === ts.SyntaxKind.PlusToken) return specimenOf(node.left, consts) + specimenOf(node.right, consts);
    return "";
  }
  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map((e) => specimenOf(e, consts)).join(" ");
  }
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
    if (node.expression.name.text === "join") return specimenOf(node.expression.expression, consts);
  }
  if (ts.isIdentifier(node)) return consts.get(node.text) ?? "";
  return "";
}

/** Every string fragment inside an expression (all branches), plus resolved identifiers. */
function fragmentsOf(node: ts.Node, consts: StringConsts): string[] {
  const out: string[] = [];
  const visit = (n: ts.Node) => {
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      out.push(n.text);
      return;
    }
    if (ts.isTemplateExpression(n)) {
      // Tokens glued to a placeholder (`icon-[${name}]`) are partial; keep only whole tokens.
      const pieces = [n.head.text, ...n.templateSpans.map((sp) => sp.literal.text)];
      pieces.forEach((piece, i) => {
        const toks = piece.split(/\s+/);
        if (i > 0 && !/^\s/.test(piece)) toks.shift();
        if (i < pieces.length - 1 && !/\s$/.test(piece)) toks.pop();
        out.push(toks.join(" "));
      });
      for (const span of n.templateSpans) visit(span.expression);
      return;
    }
    if (ts.isIdentifier(n) && consts.has(n.text)) {
      out.push(consts.get(n.text) as string);
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(node);
  return out.map(normalize).filter((s) => s.length > 0);
}

/** Display form of a template literal: static text with `${…}` placeholders. */
function templateDisplay(node: ts.TemplateExpression): string {
  let out = node.head.text;
  for (const span of node.templateSpans) out += "${…}" + span.literal.text;
  return out;
}

function staticAttrs(node: ts.JsxOpeningElement | ts.JsxSelfClosingElement): Record<string, string> {
  const out: Record<string, string> = {};
  const keep = new Set(["role", "type", "component", "aria-current", "aria-selected", "aria-label"]);
  for (const prop of node.attributes.properties) {
    if (!ts.isJsxAttribute(prop)) continue;
    const name = prop.name.getText();
    if (!keep.has(name)) continue;
    const init = prop.initializer;
    if (!init) out[name] = "true";
    else if (ts.isStringLiteral(init)) out[name] = init.text;
    else out[name] = "{…}";
  }
  return out;
}

/** First non-empty JSX text that is a direct child of an element, trimmed to 60 chars. */
function firstJsxText(node: ts.Node): string | null {
  if (!ts.isJsxElement(node)) return null;
  for (const child of node.children) {
    if (ts.isJsxText(child)) {
      const t = normalize(child.text);
      if (t.length > 0) return t.slice(0, 60);
    }
  }
  return null;
}

function enclosingJsxTags(node: ts.Node): string[] {
  const tags: string[] = [];
  let cur: ts.Node | undefined = node.parent;
  while (cur && tags.length < 5) {
    if (ts.isJsxElement(cur)) tags.push(tagNameOf(cur.openingElement));
    else if (ts.isJsxSelfClosingElement(cur)) tags.push(tagNameOf(cur));
    cur = cur.parent;
  }
  return tags;
}

/** Name a constant-context literal is bound to: variable, property, prop, or enclosing function. */
function bindingName(node: ts.Node): string | null {
  let cur: ts.Node | undefined = node.parent;
  while (cur) {
    if (ts.isVariableDeclaration(cur) || ts.isPropertyAssignment(cur) || ts.isPropertyDeclaration(cur)) {
      return cur.name.getText();
    }
    if (ts.isJsxAttribute(cur)) return cur.name.getText();
    if (ts.isFunctionDeclaration(cur) && cur.name) return cur.name.text + "()";
    if (ts.isArrowFunction(cur) || ts.isFunctionExpression(cur)) {
      const p = cur.parent;
      if (p && ts.isVariableDeclaration(p)) return p.name.getText() + "()";
    }
    if (ts.isSourceFile(cur)) break;
    cur = cur.parent;
  }
  return null;
}

/** File-local `const NAME = "string"` / template-without-substitutions bindings. */
export function stringConstants(sf: ts.SourceFile): StringConsts {
  const consts: StringConsts = new Map();
  const visit = (n: ts.Node) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer) {
      const init = n.initializer;
      if (ts.isStringLiteral(init) || ts.isNoSubstitutionTemplateLiteral(init)) {
        consts.set(n.name.text, normalize(init.text));
      }
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  return consts;
}

export interface FileScan {
  sites: ClassSite[];
  elements: ElementSite[];
  /** Exported/declared string constants that look like class lists, by name (for cross-file resolution). */
  classConstants: Record<string, string>;
}

/**
 * Scan one source file. `importedConsts` lets className={inputClass} resolve a constant declared in another file.
 */
export function scanFile(file: string, text: string, importedConsts: Record<string, string> = {}): FileScan {
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const local = stringConstants(sf);
  const consts: StringConsts = new Map(Object.entries(importedConsts));
  for (const [k, v] of local) consts.set(k, v);

  const sites: ClassSite[] = [];
  const elements: ElementSite[] = [];
  const classConstants: Record<string, string> = {};
  for (const [k, v] of local) if (looksLikeClassList(v)) classConstants[k] = v;

  // Literals that belong to a className attribute are reported through the attribute, not again on their own.
  const insideClassName = new Set<ts.Node>();
  // Constants referenced by className={IDENT}: their definition is not a separate site.
  const usedAsClassName = new Set<string>();

  const handleElement = (el: ts.JsxOpeningElement | ts.JsxSelfClosingElement) => {
    const tag = tagNameOf(el);
    let hasClassName = false;
    const attrs = staticAttrs(el);
    for (const prop of el.attributes.properties) {
      if (!ts.isJsxAttribute(prop)) continue;
      const name = prop.name.getText();
      if (name !== "className" && name !== "class") continue;
      hasClassName = true;
      const init = prop.initializer;
      if (!init) continue;
      const markInside = (n: ts.Node) => {
        insideClassName.add(n);
        ts.forEachChild(n, markInside);
      };
      markInside(init);
      let display: string;
      let dynamic: boolean;
      let via: string | null = null;
      const expr = ts.isJsxExpression(init) ? init.expression : init;
      if (!expr) continue;
      if (ts.isStringLiteral(expr) || ts.isNoSubstitutionTemplateLiteral(expr)) {
        display = normalize(expr.text);
        dynamic = false;
      } else if (ts.isIdentifier(expr) && consts.has(expr.text)) {
        display = consts.get(expr.text) as string;
        dynamic = false;
        via = expr.text;
        usedAsClassName.add(expr.text);
      } else if (ts.isTemplateExpression(expr)) {
        display = normalize(templateDisplay(expr));
        dynamic = true;
      } else {
        display = normalize(expr.getText(sf));
        dynamic = true;
      }
      sites.push({
        file,
        line: lineOf(sf, prop),
        tag,
        name: null,
        context: "className",
        display,
        specimen: normalize(specimenOf(expr, consts)),
        fragments: via ? [display] : fragmentsOf(expr, consts),
        dynamic,
        attrs,
        ancestors: enclosingJsxTags(el),
        via,
        text: ts.isJsxOpeningElement(el) ? firstJsxText(el.parent) : null,
      });
    }
    elements.push({ file, line: lineOf(sf, el), tag, hasClassName });
  };

  const visitJsx = (n: ts.Node) => {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) handleElement(n);
    ts.forEachChild(n, visitJsx);
  };
  visitJsx(sf);

  const visitLiterals = (n: ts.Node) => {
    if (ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) return;
    if (insideClassName.has(n)) return;
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)) {
      const display = ts.isTemplateExpression(n) ? normalize(templateDisplay(n)) : normalize(n.text);
      if (looksLikeClassList(display)) {
        const name = bindingName(n);
        const decl = n.parent;
        const isConstDecl =
          decl && ts.isVariableDeclaration(decl) && ts.isIdentifier(decl.name) && decl.initializer === n;
        if (!(isConstDecl && usedAsClassName.has((decl.name as ts.Identifier).text))) {
          let tag: string | null = null;
          let attrs: Record<string, string> = {};
          let p: ts.Node | undefined = n.parent;
          while (p && !ts.isJsxAttribute(p) && !ts.isStatement(p)) p = p.parent;
          if (p && ts.isJsxAttribute(p)) {
            const el = p.parent.parent;
            tag = tagNameOf(el);
            attrs = staticAttrs(el);
          }
          sites.push({
            file,
            line: lineOf(sf, n),
            tag,
            name,
            context: "constant",
            display,
            specimen: normalize(specimenOf(n, consts)),
            fragments: fragmentsOf(n, consts),
            dynamic: ts.isTemplateExpression(n),
            attrs,
            ancestors: enclosingJsxTags(n),
            via: null,
            text: null,
          });
        }
      }
      if (ts.isTemplateExpression(n)) {
        for (const span of n.templateSpans) visitLiterals(span.expression);
      }
      return;
    }
    ts.forEachChild(n, visitLiterals);
  };
  visitLiterals(sf);

  sites.sort((a, b) => a.line - b.line || a.display.localeCompare(b.display));
  return { sites, elements, classConstants };
}

/** Base utility tokens (variants stripped) across all fragments of a site. */
export function baseTokens(site: Pick<ClassSite, "fragments" | "specimen">): Set<string> {
  const out = new Set<string>();
  const sources = site.fragments.length > 0 ? site.fragments : [site.specimen];
  for (const f of sources) for (const t of tokensOf(f)) out.add(splitVariants(t).base);
  return out;
}

const has = (set: Set<string>, re: RegExp): boolean => {
  for (const t of set) if (re.test(t)) return true;
  return false;
};

const TINTS = "red|amber|yellow|green|emerald|blue|orange|rose|sky|lime|teal|purple|indigo|violet|cyan|pink";
const TINT_BG_50 = new RegExp(`^bg-(${TINTS})-50(\\/\\d+)?$`);
const TINT_BG_100 = new RegExp(`^bg-(${TINTS}|slate|gray)-100(\\/\\d+)?$`);
const ACCENT_BORDER = /^border-[sl]-4$/;
const SMALL_TEXT = /^text-(xs|\[(9|10|11)px\]|\[0\.\d+rem\])$/;
const PADDING = /^p[xytblrse]?-/;
const ROUNDED = /^rounded(-|$)/;
const SURFACE_BG = /^bg-(?!transparent$|opacity)/;
const BORDER = /^border($|-(?!none$|transparent$|0$|collapse$|separate$|spacing))/;
const SHADOW = /^shadow($|-(?!none$))/;
const BIG_TEXT = /^text-(2xl|3xl|4xl|5xl|6xl)$/;
const MID_TEXT = /^text-(lg|xl)$/;
const WEIGHT = /^font-(medium|semibold|bold|extrabold|black)$/;
const LAYOUT_ONLY = new RegExp(
  "^-?(flex|grid|gap|space|items|justify|self|content|place|w|h|min-w|max-w|min-h|max-h|size|m[xytblrse]?|p[xytblrse]?|" +
    "container|overflow|relative|absolute|static|sticky|inset|top|left|right|bottom|block|inline|hidden|order|col|row|" +
    "shrink|grow|basis|wrap|object|aspect|z|align|float|columns|sr-only|contents|visible|invisible|pointer-events|" +
    "truncate|whitespace|break|cursor|select|isolate|box|transition|duration|ease)(-|$|\\[)",
);
const TEXT_ONLY = /^(text|font|leading|tracking|uppercase|lowercase|capitalize|italic|underline|truncate|whitespace|line-clamp|decoration|tabular-nums|antialiased|opacity|break)(-|$|\[)/;

/** Predicate: does Tailwind (with the app config) generate CSS for this class token? */
export type Generates = (token: string) => boolean;
const ALWAYS: Generates = () => true;

/** Tokens of a site for which no CSS is generated (variants kept, placeholders ignored), sorted. */
export function deadTokens(site: Pick<ClassSite, "fragments" | "specimen">, generates: Generates = ALWAYS): string[] {
  const out = new Set<string>();
  const sources = site.fragments.length > 0 ? site.fragments : [site.specimen];
  for (const f of sources) for (const t of tokensOf(f)) if (!generates(t)) out.add(t);
  return [...out].sort();
}

const EMPTY_TEXT = /^(no|nothing|there (are|is) no|you (have|haven't|don't)|empty|none)\b/i;

/**
 * Classify one site into a role. Rules are applied in order; the first match wins.
 * Returned `rule` names the rule that matched, so reviewers can see why a string landed in a role.
 */
export function classifySite(site: ClassSite, generates: Generates = ALWAYS): { role: Role; rule: string } {
  const B = baseTokens(site);
  const tag = site.tag ?? "";
  const role = site.attrs.role ?? "";
  const name = site.name ?? "";
  const anc = site.ancestors;
  const allTokens = (site.fragments.length > 0 ? site.fragments : [site.specimen]).flatMap(tokensOf);

  if (allTokens.length === 0) return { role: "other", rule: "empty className" };
  if (allTokens.every((t) => !generates(t))) return { role: "unstyled", rule: "no token generates CSS" };
  if (allTokens.some((t) => /^(is|has)-[a-z]/.test(t) && !generates(t))) return { role: "unstyled", rule: "Bulma-era is-*/has-* classes" };
  if (has(B, /^animate-(pulse|spin)$/) || LOADER_TAGS.has(tag)) return { role: "skeleton-spinner", rule: "animate-pulse/spin or loader" };
  if (["dialog", "tooltip", "menu", "listbox", "alertdialog"].includes(role)) return { role: "modal-popover", rule: `role=${role}` };
  if (OVERLAY_TAGS.has(tag.split(".")[0])) return { role: "modal-popover", rule: "overlay component" };
  if (B.has("fixed") && (B.has("inset-0") || has(B, /^z-/))) return { role: "modal-popover", rule: "fixed + inset-0/z" };
  if (B.has("absolute") && has(B, SHADOW) && (has(B, /^z-/) || has(B, SURFACE_BG))) return { role: "modal-popover", rule: "absolute + shadow" };
  if (TABLE_TAGS.has(tag) || has(B, /^table-(auto|fixed)$/)) return { role: "table", rule: "table element" };
  if (FIELD_TAGS.has(tag) || /(^|[a-z])(input|textarea|select)(class|classes|style|styles)?$/i.test(name)) {
    return { role: "field", rule: "form element" };
  }
  if (["tab", "tablist"].includes(role) || "aria-selected" in site.attrs) return { role: "tabs-nav", rule: `role=${role || "aria-selected"}` };
  if (tag === "nav" || (anc.includes("nav") && (LINK_TAGS.has(tag) || tag === "button" || tag === "li"))) {
    return { role: "tabs-nav", rule: "nav or item inside nav" };
  }
  if (tag === "button" && B.has("w-full") && B.has("text-left")) return { role: "tabs-nav", rule: "full-width left-aligned button (side-nav item)" };
  if (site.text && EMPTY_TEXT.test(site.text) && tag !== "button") return { role: "empty-state", rule: "text starts with No…/Nothing…" };
  if (tag === "button" || role === "button" || /button|btn/i.test(name)) return { role: "button", rule: "button element" };
  if (LINK_TAGS.has(tag) && has(B, ROUNDED) && (has(B, SURFACE_BG) || has(B, BORDER)) && has(B, PADDING)) {
    return { role: "button", rule: "link styled as button" };
  }
  if (tag === "code" || tag === "pre" || tag === "kbd") return { role: "text", rule: "code element" };
  if (role === "alert" || role === "status") return { role: "alert", rule: `role=${role}` };
  if (has(B, ACCENT_BORDER)) return { role: "alert", rule: "border-s-4/border-l-4 accent" };
  if (tag === "" && /Alert/.test(site.file)) return { role: "alert", rule: "severity map in an Alert component" };
  if (has(B, TINT_BG_50) && (has(B, PADDING) || has(B, BORDER)) && !has(B, SMALL_TEXT)) return { role: "alert", rule: "tinted -50 bg + padding/border" };
  const smallPill = has(B, SMALL_TEXT) && has(B, ROUNDED) && has(B, PADDING);
  const roundPill = B.has("rounded-full") && has(B, /^px-/) && has(B, /^py-(0\.5|1)$/) && has(B, SURFACE_BG);
  if ((smallPill || roundPill) && !["div", "section", "article", "dl", "ul"].includes(tag)) {
    return { role: "badge", rule: smallPill ? "small text + rounded + padding" : "rounded-full pill" };
  }
  if (tag === "" && has(B, TINT_BG_100) && has(B, /^text-[a-z]+-[78]00$/) && !has(B, PADDING)) {
    return { role: "badge", rule: "colour map (-100 bg + -700/800 text)" };
  }
  if (B.has("rounded-full") && has(B, /^h-(0\.5|1|1\.5|2|2\.5|3)$/) && !has(B, /^text-/)) return { role: "progress", rule: "thin rounded-full bar" };
  if (tag === "h1") return { role: "page-header", rule: "h1" };
  if (has(B, BIG_TEXT) && /Stat/i.test(site.file)) return { role: "panel", rule: "stat value (text-2xl+ in a stats card)" };
  if (has(B, BIG_TEXT) && (tag === "" || HEADING_TAGS.has(tag) || ["div", "span", "p", "header"].includes(tag))) {
    return { role: "page-header", rule: "text-2xl+" };
  }
  if (HEADING_TAGS.has(tag)) return { role: "section-heading", rule: "h2–h6" };
  if (B.has("uppercase") && has(B, /^tracking-/) && has(B, WEIGHT)) return { role: "section-heading", rule: "uppercase eyebrow" };
  if (has(B, MID_TEXT) && has(B, WEIGHT)) return { role: "section-heading", rule: "text-lg/xl + weight" };
  if (has(B, /^bg-card-/)) return { role: "panel", rule: "card-* token" };
  if ((tag === "" || PANEL_TAGS.has(tag)) && (has(B, ROUNDED) || has(B, BORDER)) && (has(B, BORDER) || has(B, SHADOW) || has(B, SURFACE_BG)) && has(B, PADDING)) {
    return { role: "panel", rule: "rounded/bordered surface + padding" };
  }
  if (LINK_TAGS.has(tag)) return { role: "link", rule: "a/Link" };
  if (has(B, /^icon-\[/)) return { role: "icon", rule: "icon-[…]" };
  if (tag === "hr" || B.has("h-px") || has(B, /^divide-[xy]/)) return { role: "divider", rule: "hr / h-px / divide" };
  const tokens = [...B];
  if (tokens.length > 0 && tokens.every((t) => LAYOUT_ONLY.test(t))) return { role: "layout", rule: "layout-only utilities" };
  if (tokens.length > 0 && tokens.every((t) => TEXT_ONLY.test(t) || LAYOUT_ONLY.test(t))) return { role: "text", rule: "typography/colour only" };
  return { role: "other", rule: "no rule matched" };
}

export interface Variant {
  display: string;
  specimen: string;
  count: number;
  dynamic: boolean;
  contexts: SiteContext[];
  tags: string[];
  names: string[];
  rules: string[];
  via: string[];
  /** Tokens in this class string that Tailwind generates no CSS for (dead on screen). */
  dead: string[];
  refs: string[];
}

export interface RoleSummary {
  role: Role;
  total: number;
  distinct: number;
  variants: Variant[];
}

const uniqSorted = (xs: (string | null)[]): string[] =>
  [...new Set(xs.filter((x): x is string => !!x))].sort();

/** Group classified sites into roles → distinct display strings, most used first. */
export function aggregate(sites: ClassSite[], generates: Generates = ALWAYS): Record<Role, RoleSummary> {
  type Group = { sites: ClassSite[]; rules: string[]; dead: string[] };
  const byRole = new Map<Role, Map<string, Group>>();
  for (const r of ROLES) byRole.set(r, new Map());
  for (const site of sites) {
    const { role, rule } = classifySite(site, generates);
    const groups = byRole.get(role) as Map<string, Group>;
    const g = groups.get(site.display) ?? { sites: [], rules: [], dead: [] };
    g.sites.push(site);
    g.rules.push(rule);
    g.dead.push(...deadTokens(site, generates));
    groups.set(site.display, g);
  }
  const out = {} as Record<Role, RoleSummary>;
  for (const role of ROLES) {
    const groups = byRole.get(role) as Map<string, Group>;
    const variants: Variant[] = [...groups.entries()].map(([display, g]) => {
      const sorted = [...g.sites].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
      return {
        display,
        specimen: sorted[0].specimen,
        count: sorted.length,
        dynamic: sorted.some((s) => s.dynamic),
        contexts: uniqSorted(sorted.map((s) => s.context)) as SiteContext[],
        tags: uniqSorted(sorted.map((s) => s.tag)),
        names: uniqSorted(sorted.map((s) => s.name)),
        rules: uniqSorted(g.rules),
        via: uniqSorted(sorted.map((s) => s.via)),
        dead: uniqSorted(g.dead),
        refs: sorted.map((s) => `${s.file}:${s.line}`),
      };
    });
    variants.sort((a, b) => b.count - a.count || a.display.localeCompare(b.display));
    out[role] = {
      role,
      total: variants.reduce((n, v) => n + v.count, 0),
      distinct: variants.length,
      variants,
    };
  }
  return out;
}

export interface ElementSummary {
  count: number;
  withClassName: number;
  refs: string[];
}

export function aggregateElements(elements: ElementSite[], tags: string[]): Record<string, ElementSummary> {
  const out: Record<string, ElementSummary> = {};
  for (const tag of tags) out[tag] = { count: 0, withClassName: 0, refs: [] };
  const sorted = [...elements].sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  for (const el of sorted) {
    const s = out[el.tag];
    if (!s) continue;
    s.count++;
    if (el.hasClassName) s.withClassName++;
    s.refs.push(`${el.file}:${el.line}`);
  }
  return out;
}

const COLOR_FAMILIES =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const COLOR_RE = new RegExp(
  `^(bg|text|border(?:-[xytblrse])?|ring|from|via|to|divide|outline|fill|stroke|shadow|placeholder|accent|decoration|caret)-` +
    `((?:${COLOR_FAMILIES})-\\d{2,3}|white|black|transparent|current|card-[a-z]+|theme-(?:light|dark)-[a-z]+|comicvine|metron|locg|gcd|control-surface|warning|\\[#[0-9a-fA-F]+\\])` +
    `(\\/\\d+)?$`,
);

export interface TokenCount {
  token: string;
  count: number;
}

export interface Foundations {
  colorFamilies: TokenCount[];
  colorTokens: TokenCount[];
  spacing: TokenCount[];
  spacingScale: TokenCount[];
  radius: TokenCount[];
  textSize: TokenCount[];
  fontWeight: TokenCount[];
  shadow: TokenCount[];
  arbitrary: TokenCount[];
  darkVariantSites: number;
  totalSites: number;
}

/** Colour family of a colour utility (`dark:bg-slate-700/50` → `slate`), or null if not a colour utility. */
export function colorFamily(base: string): string | null {
  const m = COLOR_RE.exec(base);
  if (!m) return null;
  const value = m[2];
  const fam = new RegExp(`^(${COLOR_FAMILIES})-`).exec(value);
  if (fam) return fam[1];
  if (value.startsWith("card-")) return "card-*";
  if (value.startsWith("theme-")) return "theme-*";
  if (value.startsWith("[#")) return "arbitrary hex";
  return value;
}

const toList = (m: Map<string, number>): TokenCount[] =>
  [...m.entries()].map(([token, count]) => ({ token, count })).sort((a, b) => b.count - a.count || a.token.localeCompare(b.token));

/**
 * Count design-token usage across all sites. Each token is counted once per site (a site that lists
 * `p-2` twice counts once). Colour tokens keep a `dark:` prefix so light and dark usage are separate.
 */
export function foundations(sites: ClassSite[]): Foundations {
  const families = new Map<string, number>();
  const colors = new Map<string, number>();
  const spacing = new Map<string, number>();
  const scale = new Map<string, number>();
  const radius = new Map<string, number>();
  const textSize = new Map<string, number>();
  const weight = new Map<string, number>();
  const shadow = new Map<string, number>();
  const arbitrary = new Map<string, number>();
  const inc = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
  let darkSites = 0;
  for (const site of sites) {
    const seen = new Set<string>();
    let dark = false;
    const sources = site.fragments.length > 0 ? site.fragments : [site.specimen];
    for (const f of sources) {
      for (const tok of tokensOf(f)) {
        const { variants, base } = splitVariants(tok);
        const isDark = variants.includes("dark");
        if (isDark) dark = true;
        const key = `${isDark ? "dark:" : ""}${base}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const fam = colorFamily(base);
        if (fam) {
          inc(families, fam);
          inc(colors, key);
        }
        const sp = /^-?(p[xytblrse]?|m[xytblrse]?|gap(?:-[xy])?|space-[xy])-(\d[\d.]*|px|auto|\[.+\])$/.exec(base);
        if (sp) {
          inc(spacing, base);
          inc(scale, sp[2]);
        }
        if (ROUNDED.test(base)) inc(radius, base);
        if (/^text-(xs|sm|base|md|lg|[2-9]?xl|\[[^\]]+\])$/.test(base)) inc(textSize, base);
        if (/^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.test(base)) inc(weight, base);
        if (SHADOW.test(base)) inc(shadow, base);
        if (/\[[^\]]+\]/.test(base) && !base.startsWith("icon-[")) inc(arbitrary, base);
      }
    }
    if (dark) darkSites++;
  }
  return {
    colorFamilies: toList(families),
    colorTokens: toList(colors),
    spacing: toList(spacing),
    spacingScale: toList(scale),
    radius: toList(radius),
    textSize: toList(textSize),
    fontWeight: toList(weight),
    shadow: toList(shadow),
    arbitrary: toList(arbitrary),
    darkVariantSites: darkSites,
    totalSites: sites.length,
  };
}

/** Which files the audit scans: app source only (no tests, stories, generated code, or the library itself). */
export function shouldScan(path: string): boolean {
  if (!/\.(tsx?)$/.test(path)) return false;
  if (path.endsWith(".d.ts")) return false;
  if (/\/__tests__\/|\.test\.tsx?$|\.spec\.tsx?$|\.stories\.tsx?$/.test(path)) return false;
  if (path.includes("/components/ui/library/")) return false;
  if (path.includes("/stories/")) return false;
  if (path.endsWith("graphql/generated.ts")) return false;
  return true;
}

export const ELEMENT_TAGS = [
  "button",
  "input",
  "select",
  "textarea",
  "label",
  "Field",
  "form",
  "table",
  "th",
  "td",
  "nav",
  "a",
  "Link",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "SlidingPane",
  "Drawer.Root",
  "Drawer.Content",
  "FocusTrap",
  "Select",
  "Form",
  "Badge",
  "SourceBadge",
  "SourceKey",
  "AlertBanner",
  "AlertCard",
  "StatsCard",
  "ProgressBar",
  "T2Table",
  "Card",
  "Header",
  "PopoverButton",
  "DatePickerDialog",
  "ConnectionForm",
];

export interface CollectInput {
  commit: string;
  dirty: boolean;
  files: { path: string; text: string }[];
  /** Tailwind check from the runner; tests leave it out (every token then counts as generated). */
  generates?: Generates;
}

/** Whole pipeline: scan every file (two passes so imported string constants resolve), classify, aggregate. */
export function collectPatterns(input: CollectInput) {
  const files = input.files.filter((f) => shouldScan(f.path)).sort((a, b) => a.path.localeCompare(b.path));
  // Pass 1: class-like string constants across files, keyed by name; ambiguous names (declared twice) are dropped.
  const declared = new Map<string, string | null>();
  for (const f of files) {
    const { classConstants } = scanFile(f.path, f.text);
    for (const [k, v] of Object.entries(classConstants)) {
      declared.set(k, declared.has(k) && declared.get(k) !== v ? null : v);
    }
  }
  const shared: Record<string, string> = {};
  for (const [k, v] of declared) if (v !== null) shared[k] = v;

  const sites: ClassSite[] = [];
  const elements: ElementSite[] = [];
  for (const f of files) {
    const scan = scanFile(f.path, f.text, shared);
    sites.push(...scan.sites);
    elements.push(...scan.elements);
  }
  // A constant used via className={NAME} in another file is counted at its usages, not at its definition.
  const usedVia = new Set(sites.map((s) => s.via).filter((v): v is string => !!v));
  const kept = sites.filter((s) => !(s.context === "constant" && s.name && usedVia.has(s.name) && shared[s.name] === s.display));
  const generates = input.generates ?? ALWAYS;
  // A string outside className whose tokens all generate no CSS is not a class list (e.g. placement: "bottom-end").
  const real = kept.filter((s) => s.context === "className" || deadTokens(s, generates).length < new Set(s.fragments.flatMap(tokensOf)).size);
  kept.length = 0;
  kept.push(...real);
  const dead = new Map<string, number>();
  for (const s of kept) for (const t of deadTokens(s, generates)) dead.set(t, (dead.get(t) ?? 0) + 1);

  return {
    snapshot: {
      commit: input.commit,
      dirtyWorkingTree: input.dirty,
      filesScanned: files.length,
      files: files.map((f) => f.path),
      totalSites: kept.length,
      classNameSites: kept.filter((s) => s.context === "className").length,
      constantSites: kept.filter((s) => s.context === "constant").length,
    },
    roles: aggregate(kept, generates),
    elements: aggregateElements(elements, ELEMENT_TAGS),
    foundations: { ...foundations(kept), deadTokens: toList(dead) },
  };
}
