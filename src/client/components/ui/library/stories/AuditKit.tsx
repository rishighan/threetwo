/**
 * Story-only helpers that render the audit catalogue (audit/patterns.generated.json).
 * Not part of the library and never imported by app code.
 */
import React, { ReactNode } from "react";
import patterns from "../audit/patterns.generated.json";

export type RoleKey = keyof typeof patterns.roles;

export interface VariantData {
  display: string;
  specimen: string;
  count: number;
  dynamic: boolean;
  contexts: string[];
  tags: string[];
  names: string[];
  rules: string[];
  via: string[];
  dead: string[];
  refs: string[];
}

export interface RoleData {
  role: string;
  total: number;
  distinct: number;
  variants: VariantData[];
}

export const snapshot = patterns.snapshot;
export const foundationsData = patterns.foundations;
export const elementsData = patterns.elements as Record<string, { count: number; withClassName: number; refs: string[] }>;

export const roleData = (role: RoleKey): RoleData => patterns.roles[role] as RoleData;

/** Display names, story titles and one-line "when to use" for every role shown in the library. */
export const ROLE_INFO: { key: RoleKey; name: string; when: string; proposal: string; approved?: boolean }[] = [
  { key: "button", name: "Button", when: "Any clickable action that is not navigation.", proposal: "ui/primitives/Button.tsx (Button, IconButton)", approved: true },
  { key: "field", name: "Field", when: "Labelled form input with help, error and source badge.", proposal: "ui/forms/ (Field, Input, TextArea, Select, Toggle)", approved: true },
  { key: "badge", name: "Badge", when: "Short status or metadata label inline with text.", proposal: "ui/primitives/Badge.tsx (Badge, Pill)", approved: true },
  { key: "panel", name: "Panel", when: "A bordered surface grouping related content, with optional header/footer.", proposal: "proposed/Panel.tsx" },
  { key: "page-header", name: "PageHeader", when: "The single title (h1) at the top of a page, with subtitle and actions.", proposal: "ui/primitives/PageHeader.tsx", approved: true },
  { key: "section-heading", name: "SectionHeading", when: "Title of a section inside a page or panel (h2/h3, or eyebrow).", proposal: "ui/primitives/SectionHeading.tsx", approved: true },
  { key: "alert", name: "Alert", when: "Inline status message: error, warning, info, success.", proposal: "proposed/Alert.tsx (folds AlertBanner + AlertCard)" },
  { key: "empty-state", name: "EmptyState", when: "A list or area has nothing to show yet.", proposal: "proposed/EmptyState.tsx" },
  { key: "tabs-nav", name: "TabsNav", when: "Switch views within a page (Tabs) or between sections (SideNav).", proposal: "proposed/TabsNav.tsx (Tabs, SideNav)" },
  { key: "table", name: "Table", when: "Rows of records with column headers.", proposal: "proposed/Table.tsx (T2Table keeps pagination/sticky)" },
  { key: "modal-popover", name: "ModalPopover", when: "Content above the page: dialog (Modal) or anchored panel (Popover).", proposal: "proposed/ModalPopover.tsx" },
  { key: "skeleton-spinner", name: "SkeletonSpinner", when: "Something is loading.", proposal: "ui/primitives/Spinner.tsx (Spinner, Skeleton)", approved: true },
  { key: "progress", name: "Progress", when: "Known progress of a long task.", proposal: "proposed/Progress.tsx (folds ProgressBar)" },
  { key: "link", name: "Link", when: "Inline navigation in text.", proposal: "proposed/Link.tsx" },
  { key: "icon", name: "Icon", when: "Iconify icon with a consistent size scale.", proposal: "ui/primitives/Icon.tsx", approved: true },
  { key: "divider", name: "Divider", when: "Separate blocks, optionally with a label.", proposal: "proposed/Divider.tsx" },
  { key: "unstyled", name: "Unstyled", when: "Finding, not a component: class strings that generate no CSS.", proposal: "none (proposal: delete these classes when pages are touched)" },
];

const VOID = new Set(["input", "hr", "img", "br"]);
const INTRINSIC = new Set([
  "div", "span", "p", "a", "button", "input", "select", "textarea", "label", "h1", "h2", "h3", "h4", "h5", "h6",
  "nav", "li", "ul", "ol", "article", "section", "header", "footer", "aside", "main", "dl", "dt", "dd", "i", "code",
  "hr", "form", "figure", "small", "strong", "em", "pre", "summary", "details", "img", "option",
  "table", "thead", "tbody", "tr", "th", "td",
]);

/** Map a found tag to something renderable in a story (components become their closest element). */
const renderTag = (tag: string | undefined): string => {
  if (!tag) return "div";
  if (INTRINSIC.has(tag)) return tag;
  if (tag === "Link" || tag === "NavLink") return "a";
  if (tag === "Field") return "input";
  return "div";
};

const STUB: Record<string, string> = {
  button: "Button label",
  badge: "Badge",
  panel: "Panel content",
  "page-header": "Page title",
  "section-heading": "Section heading",
  alert: "Alert message text",
  "empty-state": "No items yet",
  "tabs-nav": "Nav item",
  table: "Cell",
  "modal-popover": "Overlay content",
  link: "Link text",
  unstyled: "Text with unstyled classes",
  layout: "Layout box",
  text: "Sample text",
  other: "Sample",
  field: "Label text",
};

/** Render one class string on a stubbed element of the found tag. */
export const Specimen = ({ role, variant }: { role: string; variant: VariantData }) => {
  const tag = renderTag(variant.tags[0]);
  const className = variant.specimen;
  const text = STUB[role] ?? "";
  if (tag === "select") {
    return (
      <select className={className} aria-label="Specimen select" defaultValue="a">
        <option value="a">Option A</option>
      </select>
    );
  }
  if (tag === "textarea") return <textarea className={className} aria-label="Specimen textarea" defaultValue="Text" />;
  if (tag === "input") return <input className={className} aria-label="Specimen input" placeholder="Field value" />;
  if (VOID.has(tag)) return React.createElement(tag, { className });
  if (["th", "td"].includes(tag)) {
    return (
      <table>
        <tbody>
          <tr>{React.createElement(tag, { className }, text)}</tr>
        </tbody>
      </table>
    );
  }
  if (tag === "tr") {
    return (
      <table>
        <tbody>
          <tr className={className}>
            <td>Cell</td>
            <td>Cell</td>
          </tr>
        </tbody>
      </table>
    );
  }
  if (["thead", "tbody"].includes(tag)) {
    return <table>{React.createElement(tag, { className }, <tr><td>Cell</td></tr>)}</table>;
  }
  if (tag === "table") {
    return (
      <table className={className}>
        <tbody>
          <tr>
            <td>Cell</td>
            <td>Cell</td>
          </tr>
        </tbody>
      </table>
    );
  }
  if (tag === "i" || role === "icon" || role === "progress" || role === "skeleton-spinner" || role === "divider") {
    return React.createElement(tag, { className });
  }
  if (tag === "li") return <ul>{React.createElement(tag, { className }, text)}</ul>;
  if (tag === "dt" || tag === "dd") return <dl>{React.createElement(tag, { className }, text)}</dl>;
  if (tag === "a") return <a className={className} href="#specimen" onClick={(e) => e.preventDefault()}>{text}</a>;
  if (tag === "button") return <button type="button" className={className}>{text}</button>;
  return React.createElement(tag, { className }, text);
};

const REFS_SHOWN = 4;

const RefList = ({ refs }: { refs: string[] }) => (
  <div className="text-xs text-slate-500 dark:text-slate-400">
    <ul className="font-hasklig">
      {refs.slice(0, REFS_SHOWN).map((r, i) => (
        <li key={`${r}-${i}`}>{r}</li>
      ))}
    </ul>
    {refs.length > REFS_SHOWN && (
      <details>
        <summary className="cursor-pointer">all {refs.length} call sites</summary>
        <ul className="font-hasklig">
          {refs.map((r, i) => (
            <li key={`${r}-${i}`}>{r}</li>
          ))}
        </ul>
      </details>
    )}
  </div>
);

/** One labelled specimen: the real class string, a live render, count and call sites. */
export const SpecimenCard = ({ role, variant, index }: { role: string; variant: VariantData; index: number }) => (
  <li className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
    <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
      <span className="font-semibold">#{index + 1}</span>
      <span className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-700">
        {variant.count} call site{variant.count === 1 ? "" : "s"}
      </span>
      <span className="font-hasklig">{variant.tags.length > 0 ? variant.tags.map((t) => `<${t}>`).join(" ") : "(no element: constant/map)"}</span>
      {variant.names.length > 0 && <span>bound to: {variant.names.join(", ")}</span>}
      {variant.via.length > 0 && <span>via constant: {variant.via.join(", ")}</span>}
      {variant.dynamic && <span className="italic">dynamic: rendered with static parts + first branch</span>}
      <span className="text-slate-400">rule: {variant.rules.join("; ")}</span>
    </div>
    <code className="mb-2 block whitespace-pre-wrap break-all rounded bg-slate-50 p-2 font-hasklig text-xs text-slate-800 dark:bg-slate-800 dark:text-slate-200">
      {variant.display || "(empty string)"}
    </code>
    {variant.dead.length > 0 && (
      <p className="mb-2 text-xs text-red-700 dark:text-red-300">
        No CSS generated for: <span className="font-hasklig">{variant.dead.join(" ")}</span>
      </p>
    )}
    <div
      className="relative mb-2 min-h-12 overflow-hidden rounded border border-dashed border-slate-300 p-3 dark:border-slate-600"
      // A transform makes this the containing block for position:fixed specimens, so overlays stay inside the frame.
      style={{ transform: "translateZ(0)", minHeight: role === "modal-popover" ? 120 : undefined }}
    >
      <Specimen role={role} variant={variant} />
    </div>
    <RefList refs={variant.refs} />
  </li>
);

/** All "as found" variants of a role, most used first. `context` splits className call sites from maps/constants. */
export const AsFound = ({ role, context }: { role: RoleKey; context?: "className" | "constant" }) => {
  const data = roleData(role);
  const variants = data.variants.filter((v) => !context || v.contexts.includes(context));
  const sites = variants.reduce((n, v) => n + v.count, 0);
  if (variants.length === 0) {
    return <p className="text-sm text-slate-500">No {context === "constant" ? "constants or maps" : "call sites"} found for this role.</p>;
  }
  return (
    <section>
      <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
        {variants.length} distinct class string{variants.length === 1 ? "" : "s"} across {sites} site{sites === 1 ? "" : "s"}
        {context === "constant" ? " (string constants and lookup maps, not className attributes)" : ""}. Snapshot at commit{" "}
        <code className="font-hasklig">{snapshot.commit}</code>. Shown exactly as found; text content is stubbed.
      </p>
      <ol className="grid gap-3">
        {variants.map((v, i) => (
          <SpecimenCard key={`${v.display}-${i}`} role={role} variant={v} index={i} />
        ))}
      </ol>
    </section>
  );
};

/** Count of the role and the rules that put class strings into it. */
export const RoleSummary = ({ role }: { role: RoleKey }) => {
  const data = roleData(role);
  const info = ROLE_INFO.find((r) => r.key === role);
  const approved = info?.approved ?? false;
  const rules = new Map<string, number>();
  for (const v of data.variants) for (const r of v.rules) rules.set(r, (rules.get(r) ?? 0) + v.count);
  return (
    <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
      <p>
        <strong>{info?.name ?? role}</strong>: {data.total} call sites, {data.distinct} distinct class strings. Status:{" "}
        <span
          className={
            approved
              ? "rounded bg-green-100 px-1.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/40 dark:text-green-300"
              : "rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
          }
        >
          {approved ? "approved 2026-12-15" : "proposed"}
        </span>
      </p>
      {info && <p className="mt-1">When to use: {info.when}</p>}
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Classified by: {[...rules.entries()].map(([r, n]) => `${r} (${n})`).join(", ")}
      </p>
    </div>
  );
};

/** Raw element usage (with or without className) for the tags that matter to a role. */
export const ElementCounts = ({ tags }: { tags: string[] }) => (
  <table className="mb-4 text-sm">
    <caption className="text-left text-xs text-slate-500">JSX element usage (every occurrence, with or without className)</caption>
    <thead>
      <tr>
        <th className="pr-4 text-left">Element</th>
        <th className="pr-4 text-left">Uses</th>
        <th className="pr-4 text-left">With className</th>
        <th className="text-left">First call sites</th>
      </tr>
    </thead>
    <tbody>
      {tags.map((t) => {
        const e = elementsData[t];
        if (!e) return null;
        return (
          <tr key={t} className="align-top">
            <td className="pr-4 font-hasklig">&lt;{t}&gt;</td>
            <td className="pr-4">{e.count}</td>
            <td className="pr-4">{e.withClassName}</td>
            <td className="font-hasklig text-xs text-slate-500">{e.refs.slice(0, 3).join(", ")}{e.refs.length > 3 ? ", …" : ""}</td>
          </tr>
        );
      })}
    </tbody>
  </table>
);

/** Frame for the proposed canonical version. */
export const Proposal = ({ notes, children, approved = false }: { notes: ReactNode; children: ReactNode; approved?: boolean }) => (
  <section
    className={
      approved
        ? "mb-6 rounded-lg border-2 border-green-400 p-4 dark:border-green-500"
        : "mb-6 rounded-lg border-2 border-dashed border-amber-400 p-4 dark:border-amber-500"
    }
  >
    <p
      className={
        approved
          ? "mb-1 text-xs font-semibold uppercase tracking-wide text-green-700 dark:text-green-300"
          : "mb-1 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300"
      }
    >
      {approved ? "Approved canonical version (2026-12-15)" : "Proposed canonical version (not approved)"}
    </p>
    <div className="mb-4 text-sm text-slate-600 dark:text-slate-300">{notes}</div>
    <div className="space-y-4">{children}</div>
  </section>
);

/** A labelled row inside a proposal or live-wrapper story. */
export const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <p className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
    <div className="flex flex-wrap items-start gap-3">{children}</div>
  </div>
);

/** Frame for a live render of an existing app component, imported where it stands. */
export const LiveExisting = ({
  source,
  component,
  notes,
  children,
}: {
  source: string;
  /** JSX tag to report usage for (from the catalogue's element counts). */
  component?: string;
  notes?: ReactNode;
  children: ReactNode;
}) => (
  <section className="mb-6 rounded-lg border border-slate-300 p-4 dark:border-slate-600">
    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Existing component, live (as found)</p>
    <p className="mb-3 font-hasklig text-xs text-slate-500">
      {source}
      {component && elementsData[component] && ` (${elementsData[component].count} JSX uses of <${component}> in app code)`}
    </p>
    {notes && <div className="mb-3 text-sm text-slate-600 dark:text-slate-300">{notes}</div>}
    {children}
  </section>
);

/** Shared meta parameters for audit stories. */
export const auditParameters = { layout: "padded" } as const;

const Banner = ({ tone, children }: { tone: "audit" | "proposed"; children: ReactNode }) => (
  <div
    role="note"
    className={`mb-4 rounded-lg px-4 py-3 text-sm ${
      tone === "proposed"
        ? "bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200"
        : "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
    }`}
  >
    {children}
  </div>
);

/** Decorator for `Audit/*` pages: evidence only. */
export const historicalBanner = (Story: React.ComponentType) => (
  <>
    <Banner tone="audit">
      <strong>Historical snapshot.</strong> This page shows what the app looked like when it was audited, before the design system was
      approved. It is evidence, not a reference: for how to build things, use <b>Design System</b> and <b>Components</b>.
    </Banner>
    <Story />
  </>
);

/** Decorator for `Proposed/*` pages: awaiting owner review, not for use. */
export const proposedBanner = (Story: React.ComponentType) => (
  <>
    <Banner tone="proposed">
      <strong>Proposed, not approved.</strong> Do not build with this component. The owner reviews it here; on approval it moves to{" "}
      <b>Components</b>. The &quot;As found&quot; specimens are a historical snapshot of the audit.
    </Banner>
    <Story />
  </>
);
