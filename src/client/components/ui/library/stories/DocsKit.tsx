/**
 * Story-only helpers for the Library/Overview and Library/Foundations MDX pages.
 * Every number comes from audit/patterns.generated.json. Not part of the library.
 */
import React from "react";
import { ROLE_INFO, elementsData, foundationsData, roleData, snapshot } from "./AuditKit";

type TokenCount = { token: string; count: number };
type FoundationKey = "colorFamilies" | "colorTokens" | "spacing" | "spacingScale" | "radius" | "textSize" | "fontWeight" | "shadow" | "arbitrary" | "deadTokens";

export const Snapshot = () => (
  <p className="text-sm">
    Snapshot: commit <code>{snapshot.commit}</code>
    {snapshot.dirtyWorkingTree ? " (with uncommitted app changes)" : ""}, {snapshot.filesScanned} app files scanned (.ts and .tsx under
    src/client; tests, stories, generated GraphQL types and this library excluded), {snapshot.totalSites} class-string sites (
    {snapshot.classNameSites} className attributes, {snapshot.constantSites} class strings in constants, maps and class props).
  </p>
);

const pill = "rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
const approvedPill = "rounded bg-green-100 px-1.5 py-0.5 text-xs font-medium text-green-800 dark:bg-green-900/40 dark:text-green-300";

export const OverviewTable = () => (
  <table className="w-full text-sm">
    <thead>
      <tr className="text-left">
        <th className="py-1 pr-3">Role</th>
        <th className="py-1 pr-3">Status</th>
        <th className="py-1 pr-3">Call sites</th>
        <th className="py-1 pr-3">Distinct strings</th>
        <th className="py-1 pr-3">When to use</th>
        <th className="py-1">Proposal</th>
      </tr>
    </thead>
    <tbody>
      {ROLE_INFO.map((r) => {
        const d = roleData(r.key);
        return (
          <tr key={r.key} className="border-t border-slate-200 align-top dark:border-slate-700">
            <td className="py-1 pr-3 font-medium">{r.name}</td>
            <td className="py-1 pr-3">
              <span className={r.approved ? approvedPill : pill}>{r.approved ? "approved" : "proposed"}</span>
            </td>
            <td className="py-1 pr-3">{d.total}</td>
            <td className="py-1 pr-3">{d.distinct}</td>
            <td className="py-1 pr-3">{r.when}</td>
            <td className="py-1 font-hasklig text-xs">{r.proposal}</td>
          </tr>
        );
      })}
      {["Field", "Input", "TextArea", "Select", "Toggle"].map((c) => (
        <tr key={c} className="border-t border-slate-200 align-top dark:border-slate-700">
          <td className="py-1 pr-3 font-medium">Forms / {c}</td>
          <td className="py-1 pr-3">
            <span className={approvedPill}>approved</span>
          </td>
          <td className="py-1 pr-3" colSpan={2}>
            from scratch (design call 14), boxed style; see Field row for what exists
          </td>
          <td className="py-1 pr-3">
            {c === "Field"
              ? "Wrap every form control: label, help, error, source badge."
              : c === "Toggle"
                ? "On/off setting that applies immediately or on save."
                : c === "Select"
                  ? "Pick one of a short fixed list."
                  : c === "TextArea"
                    ? "Multi-line text."
                    : "Single-line text, number, password."}
          </td>
          <td className="py-1 font-hasklig text-xs">ui/forms/{c}.tsx</td>
        </tr>
      ))}
    </tbody>
  </table>
);

/** Headline numbers that correct or confirm the design doc's assumptions. */
export const Findings = () => {
  const button = roleData("button");
  const el = (t: string) => elementsData[t] ?? { count: 0, withClassName: 0 };
  const fam = (f: string) => foundationsData.colorFamilies.find((c) => c.token === f)?.count ?? 0;
  const dead = foundationsData.deadTokens.reduce((n, t) => n + t.count, 0);
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm">
      <li>
        <code>&lt;button&gt;</code>: {el("button").count} elements, {el("button").withClassName} with className; the button role has{" "}
        {button.distinct} distinct class strings over {button.total} sites (the design doc's "only 3 distinct" undercounts).
      </li>
      <li>
        Form elements: {el("input").count} <code>&lt;input&gt;</code> ({el("input").withClassName} styled), {el("select").count}{" "}
        <code>&lt;select&gt;</code>, {el("textarea").count} <code>&lt;textarea&gt;</code>, {el("Field").count} react-final-form{" "}
        <code>&lt;Field&gt;</code> ({el("Field").withClassName} styled). Inputs are styled, but in {roleData("field").distinct} different ways, so
        the from-scratch decision (call 14) still stands.
      </li>
      <li>
        Colour families (per site): slate {fam("slate")}, gray {fam("gray")}; gray is the "second style language" the anti-goals forbid in library code.
      </li>
      <li>
        {roleData("unstyled").total} sites ({dead} token uses) carry classes that generate no CSS: Bulma leftovers, Font Awesome, and
        Tailwind-3-only names such as <code>text-md</code>. See Library/Proposed/Unstyled (finding).
      </li>
      <li>
        {foundationsData.darkVariantSites} of {foundationsData.totalSites} sites use a <code>dark:</code> variant.
      </li>
    </ul>
  );
};

/** Visual sample for a colour token; dark: tokens render inside a .dark wrapper so they show in either theme. */
const Swatch = ({ token }: { token: string }) => {
  const isDark = token.startsWith("dark:");
  const base = isDark ? token.slice(5) : token;
  let sample: React.ReactNode = null;
  if (base.startsWith("bg-")) sample = <span className={`inline-block h-4 w-8 rounded border border-slate-300 ${token}`} />;
  else if (base.startsWith("text-")) sample = <span className={`font-semibold ${token}`}>Aa</span>;
  else if (base.startsWith("border-")) sample = <span className={`inline-block h-4 w-8 rounded border-2 ${token}`} />;
  if (!sample) return null;
  return isDark ? (
    <span className="dark inline-flex rounded bg-slate-800 px-1">{sample}</span>
  ) : (
    <span className="inline-flex rounded bg-white px-1">{sample}</span>
  );
};

export const CountTable = ({ data, limit = 20, swatch = false }: { data: FoundationKey; limit?: number; swatch?: boolean }) => {
  const rows = (foundationsData[data] as TokenCount[]).slice(0, limit);
  const total = (foundationsData[data] as TokenCount[]).length;
  return (
    <table className="text-sm">
      <thead>
        <tr className="text-left">
          <th className="pr-4">Token</th>
          <th className="pr-4">Sites</th>
          {swatch && <th>Sample</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((t) => (
          <tr key={t.token}>
            <td className="pr-4 font-hasklig text-xs">{t.token}</td>
            <td className="pr-4">{t.count}</td>
            {swatch && (
              <td>
                <Swatch token={t.token} />
              </td>
            )}
          </tr>
        ))}
      </tbody>
      {total > limit && (
        <tfoot>
          <tr>
            <td colSpan={3} className="text-xs text-slate-500">
              … {total - limit} more in patterns.generated.json
            </td>
          </tr>
        </tfoot>
      )}
    </table>
  );
};

/** Tokens used on at most `max` sites: candidates for the owner to rule out. */
export const Rare = ({ data, max = 2 }: { data: FoundationKey; max?: number }) => {
  const rare = (foundationsData[data] as TokenCount[]).filter((t) => t.count <= max);
  if (rare.length === 0) return <p className="text-sm">None.</p>;
  return <p className="font-hasklig text-xs">{rare.map((t) => `${t.token} (${t.count})`).join(", ")}</p>;
};
