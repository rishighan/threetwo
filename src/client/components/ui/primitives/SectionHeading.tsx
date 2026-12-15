/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Canonical SectionHeading for the "section-heading" role.
 *
 * Evidence: `mb-3 text-xl font-semibold text-slate-700 dark:text-slate-200` (Settings), `text-lg font-semibold`,
 * uppercase eyebrows `text-xs font-semibold|bold uppercase tracking-wide|wider|widest text-slate-400|500`,
 * and the ruled heading `text-xl text-slate-500 ... + <span class="h-px flex-1 bg-slate-200 dark:bg-slate-400">` (4 sites).
 */
import React, { ReactNode } from "react";
import { cx } from "./cx";

export interface SectionHeadingProps {
  /** Heading level; pick the one that fits the document outline. */
  level?: 2 | 3;
  /** "title" = normal section title, "eyebrow" = small uppercase label above a group. */
  variant?: "title" | "eyebrow";
  /** Draw a hairline rule after the text (audit: ConnectionForm / PastImportsTable / MatchPanel). */
  rule?: boolean;
  actions?: ReactNode;
  children: ReactNode;
}

export const SectionHeading = ({ level = 2, variant = "title", rule = false, actions, children }: SectionHeadingProps) => {
  const Tag = level === 2 ? "h2" : "h3";
  const text =
    variant === "eyebrow"
      ? "text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400"
      : cx(level === 2 ? "text-xl" : "text-lg", "font-semibold text-slate-700 dark:text-slate-200");
  return (
    <div className="mb-3 flex items-center gap-4">
      <Tag className={text}>{children}</Tag>
      {rule && <span aria-hidden="true" className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />}
      {actions && <div className={cx("flex items-center gap-2", !rule && "ml-auto")}>{actions}</div>}
    </div>
  );
};
