/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Canonical Icon for the "icon" role.
 *
 * Evidence: ~120 icon sites, almost all `<i className="icon-[solar--…] h-5 w-5">` or `w-6 h-6`, frequently wrapped
 * in a redundant `<span className="w-5 h-5">`. Iconify classes must appear literally in source so Tailwind
 * generates them; pass the full class, never build it from a name.
 *
 * House style (owner decision): Solar **bold-duotone** is the single icon style, e.g.
 * `icon-[solar--settings-bold-duotone]`. Do not mix in -outline, -bold, -linear or -broken variants.
 */
import React from "react";
import { cx } from "./cx";

export type IconSize = "sm" | "md" | "lg";
const sizes: Record<IconSize, string> = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-6 w-6" };

export interface IconProps {
  /** Full Iconify class, e.g. "icon-[solar--settings-bold-duotone]". */
  icon: string;
  size?: IconSize;
  /** If given the icon is announced; otherwise it is decorative (aria-hidden). */
  label?: string;
  className?: string;
}

export const Icon = ({ icon, size = "md", label, className }: IconProps) => (
  <i
    className={cx(icon, sizes[size], "inline-block shrink-0", className)}
    aria-hidden={label ? undefined : true}
    role={label ? "img" : undefined}
    aria-label={label}
  />
);
