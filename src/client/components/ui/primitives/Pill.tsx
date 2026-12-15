/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Pill for the "pill" role: STATUS information.
 *
 * Owner direction: pills are fully rounded (`rounded-full`), used for statuses, with a leading dot or text only.
 * No icon prop: glyphs belong to Badge. The dot is decorative (aria-hidden); the text always carries the meaning,
 * so status is never conveyed by colour alone. `pulse` marks a live / in-progress state and only animates when
 * the user has not asked for reduced motion (`motion-safe:`).
 */
import React, { ReactNode } from "react";
import { cx } from "./cx";

export type PillTone = "neutral" | "info" | "success" | "warning" | "danger";

const tones: Record<PillTone, string> = {
  neutral: "bg-slate-100 text-slate-800 dark:bg-slate-600 dark:text-slate-100",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-800/50 dark:text-blue-200",
  success: "bg-green-100 text-green-800 dark:bg-green-800/50 dark:text-green-200",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-700/40 dark:text-amber-200",
  danger: "bg-red-100 text-red-800 dark:bg-red-800/50 dark:text-red-200",
};

const dots: Record<PillTone, string> = {
  neutral: "bg-slate-400",
  info: "bg-blue-500",
  success: "bg-green-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
};

export interface PillProps {
  tone?: PillTone;
  /** Show the leading status dot (default true). Use `dot={false}` for the text-only form. */
  dot?: boolean;
  /** Live / in-progress: the dot pulses (motion-safe only). */
  pulse?: boolean;
  className?: string;
  /** Status text; required because it carries the meaning. */
  children: ReactNode;
}

export const Pill = ({ tone = "neutral", dot = true, pulse = false, className, children }: PillProps) => (
  <span className={cx("inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", tones[tone], className)}>
    {dot && (
      <span aria-hidden="true" className={cx("h-1.5 w-1.5 shrink-0 rounded-full", dots[tone], pulse && "motion-safe:animate-pulse")} />
    )}
    <span className="min-w-0">{children}</span>
  </span>
);
