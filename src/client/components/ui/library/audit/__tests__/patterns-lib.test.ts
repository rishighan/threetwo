import {
  aggregate,
  classifySite,
  collectPatterns,
  colorFamily,
  deadTokens,
  foundations,
  looksLikeClassList,
  scanFile,
  shouldScan,
  splitVariants,
  tokensOf,
  type ClassSite,
} from "../patterns-lib";

/** Build a site with sensible defaults for classifier tests. */
const site = (over: Partial<ClassSite>): ClassSite => {
  const display = over.display ?? "";
  return {
    file: "src/client/components/X.tsx",
    line: 1,
    tag: "div",
    name: null,
    context: "className",
    display,
    specimen: display,
    fragments: [display],
    dynamic: false,
    attrs: {},
    ancestors: [],
    via: null,
    text: null,
    ...over,
  };
};

describe("token helpers", () => {
  it("splits variants without breaking arbitrary values", () => {
    expect(splitVariants("dark:hover:bg-slate-700/50")).toEqual({ variants: ["dark", "hover"], base: "bg-slate-700/50" });
    expect(splitVariants("bg-[url(a:b)]")).toEqual({ variants: [], base: "bg-[url(a:b)]" });
    expect(splitVariants("!p-2").base).toBe("p-2");
  });

  it("drops template placeholders when tokenising", () => {
    expect(tokensOf("p-2 ${…} rounded   text-sm")).toEqual(["p-2", "rounded", "text-sm"]);
  });

  it("recognises class lists and rejects prose, ids and single words", () => {
    expect(looksLikeClassList("rounded-lg bg-white p-2")).toBe(true);
    expect(looksLikeClassList("dark:bg-slate-700")).toBe(true);
    expect(looksLikeClassList("hidden")).toBe(false);
    expect(looksLikeClassList("Mark as wanted")).toBe(false);
    expect(looksLikeClassList("submit")).toBe(false);
    expect(looksLikeClassList("")).toBe(false);
  });

  it("maps colour utilities to families", () => {
    expect(colorFamily("bg-slate-700/50")).toBe("slate");
    expect(colorFamily("border-s-gray-200")).toBe("gray");
    expect(colorFamily("bg-card-wanted")).toBe("card-*");
    expect(colorFamily("text-theme-dark-heading")).toBe("theme-*");
    expect(colorFamily("text-sm")).toBeNull();
  });
});

describe("scanFile", () => {
  const source = `
import React from "react";
import "./styles.css";
const inputClass = "block w-full rounded-lg border p-2";
const severity = { error: "bg-red-50 dark:bg-red-900/20" };
export const X = ({ on }: { on: boolean }) => (
  <div className="rounded-lg border p-4">
    <p>Don't break on apostrophes, "quotes" or p-2 in text</p>
    <input className={inputClass} />
    <span className={\`text-xs px-2 \${on ? "bg-green-100" : "bg-red-100"} rounded\`}>x</span>
    <select />
    <button className="px-4 py-2" type="submit" role="button">Go</button>
  </div>
);
`;
  const scan = scanFile("src/client/X.tsx", source);

  it("finds className attributes with tag, line and static display", () => {
    const div = scan.sites.find((s) => s.display === "rounded-lg border p-4");
    expect(div).toMatchObject({ tag: "div", line: 7, context: "className", dynamic: false });
  });

  it("resolves className={CONST} through string constants and does not count the definition again", () => {
    const input = scan.sites.find((s) => s.tag === "input");
    expect(input).toMatchObject({ display: "block w-full rounded-lg border p-2", via: "inputClass" });
    expect(scan.sites.filter((s) => s.display === "block w-full rounded-lg border p-2")).toHaveLength(1);
  });

  it("keeps template expressions as one dynamic site with placeholders, specimen from the first branch", () => {
    const span = scan.sites.find((s) => s.tag === "span");
    expect(span?.display).toBe("text-xs px-2 ${…} rounded");
    expect(span?.dynamic).toBe(true);
    expect(span?.specimen).toBe("text-xs px-2 bg-green-100 rounded");
    expect(span?.fragments).toEqual(expect.arrayContaining(["bg-green-100", "bg-red-100"]));
  });

  it("reports class-like constants outside className, ignoring imports and JSX text", () => {
    const constants = scan.sites.filter((s) => s.context === "constant");
    expect(constants.map((s) => [s.name, s.display])).toEqual([["error", "bg-red-50 dark:bg-red-900/20"]]);
    expect(scan.sites.some((s) => s.display.includes("styles.css"))).toBe(false);
  });

  it("records static attributes and every JSX element, with or without className", () => {
    expect(scan.sites.find((s) => s.tag === "button")?.attrs).toEqual({ type: "submit", role: "button" });
    expect(scan.elements.map((e) => [e.tag, e.hasClassName])).toEqual([
      ["div", true],
      ["p", false],
      ["input", true],
      ["span", true],
      ["select", false],
      ["button", true],
    ]);
  });

  it("drops tokens glued to a template placeholder from fragments", () => {
    const s = scanFile("a.tsx", "const A = () => <i className={`h-5 icon-[${name}] w-5`} />;").sites[0];
    expect(s.fragments).toEqual(["h-5", "w-5"]);
  });

  it("captures the element's direct text for empty-state detection", () => {
    const s = scanFile("a.tsx", 'const A = () => <p className="text-sm text-slate-500">No results found</p>;').sites[0];
    expect(s.text).toBe("No results found");
  });
});

describe("classifySite", () => {
  const role = (over: Partial<ClassSite>, generates?: (t: string) => boolean) => classifySite(site(over), generates).role;

  it("classifies by element first", () => {
    expect(role({ tag: "button", display: "px-4 py-2 rounded-lg" })).toBe("button");
    expect(role({ tag: "input", display: "rounded border p-2" })).toBe("field");
    expect(role({ tag: "td", display: "px-3 py-2" })).toBe("table");
    expect(role({ tag: "h1", display: "text-2xl font-bold" })).toBe("page-header");
    expect(role({ tag: "h2", display: "text-xl" })).toBe("section-heading");
    expect(role({ tag: "nav", display: "flex gap-6" })).toBe("tabs-nav");
    expect(role({ tag: "a", display: "underline", ancestors: ["li", "ul", "nav"] })).toBe("tabs-nav");
  });

  it("classifies by class shape", () => {
    expect(role({ tag: "span", display: "inline-flex text-xs px-2 rounded-md bg-slate-50" })).toBe("badge");
    expect(role({ display: "rounded-lg border-s-4 border-blue-500 bg-blue-50 p-4" })).toBe("alert");
    expect(role({ display: "rounded-lg bg-red-50 p-3 text-red-800" })).toBe("alert");
    expect(role({ display: "fixed inset-0 bg-black/50 z-40" })).toBe("modal-popover");
    expect(role({ display: "animate-spin rounded-full h-4 w-4" })).toBe("skeleton-spinner");
    expect(role({ display: "w-full bg-gray-200 rounded-full h-3 overflow-hidden" })).toBe("progress");
    expect(role({ display: "rounded-lg border border-slate-200 bg-white p-4" })).toBe("panel");
    expect(role({ tag: "i", display: "icon-[solar--x] h-5 w-5" })).toBe("icon");
    expect(role({ tag: "span", display: "h-px flex-1 bg-slate-200" })).toBe("divider");
    expect(role({ display: "flex items-center gap-2" })).toBe("layout");
    expect(role({ tag: "p", display: "text-sm text-slate-500" })).toBe("text");
    expect(role({ tag: "p", display: "text-sm text-slate-500", text: "No downloads yet" })).toBe("empty-state");
  });

  it("uses role attributes", () => {
    expect(role({ display: "text-red-600", tag: "p", attrs: { role: "alert" } })).toBe("alert");
    expect(role({ display: "bg-slate-400 p-2", attrs: { role: "tooltip" } })).toBe("modal-popover");
    expect(role({ tag: "button", display: "px-2", attrs: { role: "tab" } })).toBe("tabs-nav");
  });

  it("puts strings that generate no CSS (e.g. Bulma leftovers) in unstyled", () => {
    const tw = (t: string) => !/^(field|control|tag|is-.*|has-.*)$/.test(t);
    expect(role({ display: "field is-horizontal" }, tw)).toBe("unstyled");
    expect(role({ tag: "span", display: "icon is-small mr-2" }, tw)).toBe("unstyled");
    expect(role({ tag: "button", display: "px-4 py-2" }, tw)).toBe("button");
    expect(deadTokens(site({ display: "tag p-2 is-light" }), tw)).toEqual(["is-light", "tag"]);
  });

  it("reports empty className strings as other", () => {
    expect(classifySite(site({ display: "", fragments: [] }))).toEqual({ role: "other", rule: "empty className" });
  });
});

describe("aggregate and foundations", () => {
  const sites = [
    site({ tag: "button", display: "px-4 py-2", file: "b.tsx", line: 9 }),
    site({ tag: "button", display: "px-4 py-2", file: "a.tsx", line: 3 }),
    site({ tag: "button", display: "px-2 dark:bg-slate-700 bg-slate-100", file: "a.tsx", line: 1 }),
  ];

  it("groups identical strings, counts exactly, sorts by count then refs by file:line", () => {
    const { button } = aggregate(sites);
    expect(button.total).toBe(3);
    expect(button.distinct).toBe(2);
    expect(button.variants[0]).toMatchObject({ display: "px-4 py-2", count: 2, refs: ["a.tsx:3", "b.tsx:9"] });
  });

  it("counts tokens once per site and keeps dark: colour usage separate", () => {
    const f = foundations([...sites, site({ display: "p-2 p-2 dark:bg-slate-700" })]);
    expect(f.colorTokens).toEqual(
      expect.arrayContaining([
        { token: "dark:bg-slate-700", count: 2 },
        { token: "bg-slate-100", count: 1 },
      ]),
    );
    expect(f.spacing.find((t) => t.token === "p-2")?.count).toBe(1);
    expect(f.colorFamilies[0]).toEqual({ token: "slate", count: 3 });
    expect(f.darkVariantSites).toBe(2);
  });
});

describe("collectPatterns", () => {
  it("scans only app files and resolves constants imported from another file", () => {
    const result = collectPatterns({
      commit: "abc1234",
      dirty: false,
      files: [
        { path: "src/client/components/fields/types.ts", text: 'export const inputClass = "block w-full rounded-lg border p-2";' },
        {
          path: "src/client/components/fields/Text.tsx",
          text: 'import { inputClass } from "./types";\nexport const T = () => <input className={inputClass} />;',
        },
        { path: "src/client/components/__tests__/T.test.tsx", text: 'const x = <button className="px-9" />;' },
        { path: "src/client/components/ui/library/proposed/Button.tsx", text: 'const x = <button className="px-9" />;' },
      ],
    });
    expect(result.snapshot).toMatchObject({ commit: "abc1234", filesScanned: 2, totalSites: 1 });
    expect(result.roles.field.variants[0]).toMatchObject({
      display: "block w-full rounded-lg border p-2",
      via: ["inputClass"],
      refs: ["src/client/components/fields/Text.tsx:2"],
    });
    expect(result.roles.button.total).toBe(0);
    expect(result.elements.input.count).toBe(1);
  });

  it("is deterministic regardless of input order", () => {
    const files = [
      { path: "src/client/b.tsx", text: 'const B = () => <div className="rounded border p-2" />;' },
      { path: "src/client/a.tsx", text: 'const A = () => <div className="rounded border p-2" />;' },
    ];
    const one = collectPatterns({ commit: "c", dirty: false, files });
    const two = collectPatterns({ commit: "c", dirty: false, files: [...files].reverse() });
    expect(JSON.stringify(one)).toBe(JSON.stringify(two));
  });

  it("excludes tests, stories, declaration files, generated code and the library", () => {
    expect(shouldScan("src/client/components/A.tsx")).toBe(true);
    expect(shouldScan("src/client/components/a.ts")).toBe(true);
    expect(shouldScan("src/client/components/__tests__/A.test.tsx")).toBe(false);
    expect(shouldScan("src/client/stories/A.stories.tsx")).toBe(false);
    expect(shouldScan("src/client/types/index.d.ts")).toBe(false);
    expect(shouldScan("src/client/graphql/generated.ts")).toBe(false);
    expect(shouldScan("src/client/components/ui/library/proposed/Button.tsx")).toBe(false);
    expect(shouldScan("src/client/assets/a.css")).toBe(false);
  });
});
