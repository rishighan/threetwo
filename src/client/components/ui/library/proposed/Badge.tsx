/**
 * PROPOSED (not approved). Canonical Badge for the "badge" role.
 *
 * Evidence: the dominant found badge is
 * `inline-flex items-center bg-slate-50 text-slate-800 text-xs font-medium px-2 rounded-md dark:text-slate-900 dark:bg-slate-400`
 * (plus ~10 near-copies differing only in padding / bg shade), and coloured maps
 * `bg-X-100 text-X-800 dark:bg-X-900/40 dark:text-X-300` for source/status badges.
 */
import React, { ReactNode } from "react";
import { cx } from "../../primitives/cx";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

const tones: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-800 dark:bg-slate-400 dark:text-slate-900",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  success: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  danger: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
};

export interface BadgeProps {
  tone?: BadgeTone;
  /** Full Iconify class shown before the text. */
  icon?: string;
  className?: string;
  children: ReactNode;
}

export const Badge = ({ tone = "neutral", icon, className, children }: BadgeProps) => (
  <span className={cx("inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium", tones[tone], className)}>
    {icon && <i aria-hidden="true" className={cx(icon, "h-3.5 w-3.5")} />}
    {children}
  </span>
);
