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
import { statusSoft } from "../foundations";

export type PillTone = "neutral" | "info" | "success" | "warning" | "danger";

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
  <span className={cx("inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium", statusSoft[tone], className)}>
    {dot && (
      <span aria-hidden="true" className={cx("h-1.5 w-1.5 shrink-0 rounded-full", dots[tone], pulse && "motion-safe:animate-pulse")} />
    )}
    <span className="min-w-0">{children}</span>
  </span>
);
