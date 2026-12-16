/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Canonical Button for the "button" role.
 *
 * Evidence (audit): the app's most repeated action button is the bordered green pill
 * (`rounded-lg border border-green-400 bg-green-200 px-* py-* ... focus:ring`) and the
 * ReconcilerDrawer's slate buttons (`px-4 py-2 text-sm rounded-lg font-medium transition-colors`,
 * secondary `border border-slate-200 ... hover:bg-slate-50`, ghost `text-slate-600 hover:bg-slate-100`,
 * icon `p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100`).
 * Proposal keeps the green as "primary" (it is the app's recognisable action colour) and makes everything else slate.
 */
import React, { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx";
import { Spinner } from "./Spinner";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "sm" | "md";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Full Iconify class, e.g. "icon-[solar--diskette-bold-duotone]" (must be a literal so Tailwind sees it). */
  icon?: string;
  /** Shows the approved Spinner in place of the icon, sets aria-busy and disables the button. */
  loading?: boolean;
  children: ReactNode;
}

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:focus-visible:ring-slate-300 dark:focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary:
    "border border-green-400 bg-green-200 text-slate-800 hover:bg-green-300 dark:border-green-300 dark:bg-green-300 dark:text-slate-900 dark:hover:bg-green-200",
  secondary:
    "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700",
  danger:
    "border border-red-400 bg-red-200 text-red-900 hover:bg-red-300 dark:border-red-300 dark:bg-red-300 dark:text-red-950 dark:hover:bg-red-200",
  ghost: "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
};

const sizes: Record<ButtonSize, string> = {
  // leading-[18px] = the sm glyph height (h-4.5), so a glyph, plain text and the spinner all give the same button height.
  sm: "px-2.5 py-1.5 text-xs leading-[18px]",
  md: "px-3.5 py-2 text-sm",
};

export const Button = ({
  variant = "secondary",
  size = "md",
  icon,
  loading = false,
  disabled,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading || undefined}
    className={cx(base, variants[variant], sizes[size], className)}
    {...rest}
  >
    {loading ? (
      // aria-hidden: the button's own text stays its accessible name; aria-busy announces the pending state.
      <span aria-hidden="true" className={cx("inline-flex items-center", size === "sm" && "h-[18px]")}>
        <Spinner size="sm" />
      </span>
    ) : (
      icon && <i aria-hidden="true" className={cx(icon, size === "sm" ? "h-4.5 w-4.5" : "h-5 w-5", "shrink-0")} />
    )}
    {children}
  </button>
);

export type IconButtonSize = "sm" | "md";

export interface IconButtonProps extends ComponentPropsWithRef<"button"> {
  /** Full Iconify class. */
  icon: string;
  /** Required: icon-only buttons need an accessible name. */
  label: string;
  /**
   * sm (default): 20px glyph in a 32px target. md: 24px glyph in a 36px target (banner dismiss, drawer and modal close),
   * the larger touch target (owner 2026-12-16: "it needs to be bigger").
   */
  size?: IconButtonSize;
  /**
   * Replaces the default colours (slate text, slate hover tint, slate focus ring; not merged). Pass the text colour, a hover
   * background and a `focus-visible:ring-*` colour together, e.g. `bannerDismiss.danger` from foundations for a tinted banner.
   */
  colorClassName?: string;
}

const iconButtonSizes: Record<IconButtonSize, { box: string; glyph: string }> = {
  sm: { box: "p-1.5", glyph: "h-5 w-5" },
  md: { box: "p-1.5", glyph: "h-6 w-6" },
};

const iconButtonColours =
  "text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus-visible:ring-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-300";

/** Icon-only button (audit: `p-1.5 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100`). */
export const IconButton = ({ icon, label, type = "button", size = "sm", colorClassName = iconButtonColours, className, ...rest }: IconButtonProps) => (
  <button
    type={type}
    aria-label={label}
    title={label}
    className={cx(
      "inline-flex items-center justify-center rounded-md transition-colors focus:outline-none focus-visible:ring-2 disabled:opacity-50",
      iconButtonSizes[size].box,
      colorClassName,
      className,
    )}
    {...rest}
  >
    <i aria-hidden="true" className={cx(icon, iconButtonSizes[size].glyph)} />
  </button>
);
