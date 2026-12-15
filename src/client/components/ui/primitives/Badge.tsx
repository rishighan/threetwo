/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Canonical Badge for the "badge" role.
 *
 * Owner direction: badges are rounded RECTANGLES (`rounded-md`) used WITH a glyph (Solar bold-duotone).
 * Statuses belong to Pill (fully rounded, dot or text-only), not Badge.
 *
 * Forms: leading glyph + text, text only, icon-only (needs `label`), optional trailing `count`.
 * Emphasis: `soft` (default) or `solid` (stronger fill, for counts).
 * Tones come from foundations.status (light + dark); neutral is slate.
 */
import React, { ReactNode } from "react";
import { cx } from "./cx";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";
export type BadgeEmphasis = "soft" | "solid";
/** md (default): roomy, 20px glyph. sm: compact for dense table cells and field headers. */
export type BadgeSize = "md" | "sm";

const soft: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-800 dark:bg-slate-600 dark:text-slate-100",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-800/50 dark:text-blue-200",
  success: "bg-green-100 text-green-800 dark:bg-green-800/50 dark:text-green-200",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-700/40 dark:text-amber-200",
  danger: "bg-red-100 text-red-800 dark:bg-red-800/50 dark:text-red-200",
};

const solid: Record<BadgeTone, string> = {
  neutral: "bg-slate-700 text-white dark:bg-slate-300 dark:text-slate-900",
  info: "bg-blue-700 text-white dark:bg-blue-400 dark:text-blue-950",
  success: "bg-green-700 text-white dark:bg-green-400 dark:text-green-950",
  warning: "bg-amber-600 text-white dark:bg-amber-400 dark:text-amber-950",
  danger: "bg-red-700 text-white dark:bg-red-400 dark:text-red-950",
};

interface BadgeCommon {
  tone?: BadgeTone;
  emphasis?: BadgeEmphasis;
  size?: BadgeSize;
  /** Full Iconify class (Solar bold-duotone), shown before the text. */
  icon?: string;
  className?: string;
}

/** Text badge (optionally with a leading glyph and a trailing count). */
export interface TextBadgeProps extends BadgeCommon {
  children: ReactNode;
  /** Trailing count or short text, e.g. 12. */
  count?: ReactNode;
  label?: string;
}

/** Icon-only badge: `label` is required because there is no text. */
export interface IconOnlyBadgeProps extends BadgeCommon {
  icon: string;
  children?: undefined;
  count?: undefined;
  label: string;
}

export type BadgeProps = TextBadgeProps | IconOnlyBadgeProps;

export const Badge = ({ tone = "neutral", emphasis = "soft", size = "md", icon, className, children, count, label }: BadgeProps) => {
  const iconOnly = children === undefined || children === null || children === false;
  if (iconOnly && !label && process.env.NODE_ENV !== "production") {
    console.warn("Badge: an icon-only badge needs a `label` for assistive technology.");
  }
  return (
    <span
      className={cx(
        "inline-flex max-w-full items-center rounded-md text-xs font-medium",
        size === "sm" ? "gap-1 py-0.5" : "gap-1.5 py-1",
        size === "sm" ? (iconOnly ? "px-1" : "px-2") : iconOnly ? "p-1" : "px-2",
        (emphasis === "solid" ? solid : soft)[tone],
        className,
      )}
      {...(iconOnly && label ? { role: "img", "aria-label": label } : {})}
    >
      {icon && <i aria-hidden="true" className={cx(icon, size === "sm" ? "h-4 w-4" : "h-4.5 w-4.5", "shrink-0")} />}
      {!iconOnly && <span className="min-w-0">{children}</span>}
      {count !== undefined && count !== null && <span className="shrink-0 tabular-nums opacity-80">{count}</span>}
    </span>
  );
};
