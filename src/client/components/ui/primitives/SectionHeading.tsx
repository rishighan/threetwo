/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Canonical SectionHeading for the "section-heading" role.
 *
 * Evidence: `mb-3 text-xl font-semibold text-slate-700 dark:text-slate-200` (Settings), `text-lg font-semibold`,
 * uppercase eyebrows `text-xs font-semibold|bold uppercase tracking-wide|wider|widest text-slate-400|500`,
 * and the ruled heading `text-xl text-slate-500 ... + <span class="h-px flex-1 bg-slate-200 dark:bg-slate-400">` (4 sites).
 */
import React, { ReactNode } from "react";
import { cx } from "./cx";

/** Small uppercase group label recipe (the eyebrow variant); reuse where a non-heading label is needed. */
export const eyebrowClass = "text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400";

export interface SectionHeadingProps {
  /** id for the heading element (for aria-labelledby). */
  id?: string;
  /** Heading level; pick the one that fits the document outline. */
  level?: 2 | 3;
  /** "title" = normal section title, "eyebrow" = small uppercase label above a group. */
  variant?: "title" | "eyebrow";
  /** "sm" = compact 16px (`text-base`) semibold heading for group headings; omitted = the level's size (h2 20px, h3 18px). */
  size?: "sm";
  /** Draw a hairline rule after the text (audit: ConnectionForm / PastImportsTable / MatchPanel). */
  rule?: boolean;
  actions?: ReactNode;
  children: ReactNode;
}

export const SectionHeading = ({ id, level = 2, variant = "title", size, rule = false, actions, children }: SectionHeadingProps) => {
  const Tag = level === 2 ? "h2" : "h3";
  const text =
    variant === "eyebrow"
      ? eyebrowClass
      : cx(size === "sm" ? "text-base" : level === 2 ? "text-xl" : "text-lg", "font-semibold text-slate-700 dark:text-slate-200");
  return (
    <div className="mb-3 flex items-center gap-4">
      <Tag id={id} className={text}>{children}</Tag>
      {rule && <span aria-hidden="true" className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />}
      {actions && <div className={cx("flex items-center gap-2", !rule && "ml-auto")}>{actions}</div>}
    </div>
  );
};
