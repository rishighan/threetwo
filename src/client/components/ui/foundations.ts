/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md): Foundations for typography and colours/themes.
 * Class recipes for the approved light/dark mapping table. Every value is a literal string so Tailwind sees it.
 * Neutrals are slate only (no gray-*). Source colours are for source marks only.
 */

/** Text colours. */
export const text = {
  primary: "text-slate-900 dark:text-white",
  secondary: "text-slate-700 dark:text-slate-200",
  muted: "text-slate-500 dark:text-slate-400",
} as const;

/** Backgrounds. */
export const surface = {
  base: "bg-white dark:bg-slate-800",
  subtle: "bg-slate-50 dark:bg-slate-900/40",
  subtleStrong: "bg-slate-100 dark:bg-slate-700",
  page: "bg-theme-light-bg dark:bg-theme-dark-bg",
} as const;

/** Borders (`control` is for form controls). */
export const border = {
  base: "border-slate-200 dark:border-slate-700",
  control: "border-slate-300 dark:border-slate-600",
} as const;

/** Status colours: red / amber / blue / green (tinted background + readable text). */
export const status = {
  danger: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  success: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
} as const;

/** Comic-state card colours (existing `card-*` tokens). */
export const card = {
  wanted: "bg-card-wanted",
  delete: "bg-card-delete",
  scraped: "bg-card-scraped",
  uncompressed: "bg-card-uncompressed",
  imported: "bg-card-imported",
  missing: "bg-card-missing",
  info: "bg-card-info",
} as const;

/** Metadata source brand colours: for source marks only (never for general UI). */
export const sourceMark = {
  comicvine: "bg-comicvine",
  metron: "bg-metron",
  locg: "bg-locg",
  gcd: "bg-gcd",
} as const;

/** Theme heading/accent tokens. */
export const theme = {
  heading: "text-theme-light-heading dark:text-theme-dark-heading",
  accent: "bg-theme-light-accent dark:bg-theme-dark-accent",
} as const;

/** Type scale: xs labels/badges/table headers, sm body and controls, lg/xl section headings, 2xl-3xl page title. */
export const type = {
  label: "text-xs",
  body: "text-sm",
  sectionSm: "text-lg",
  section: "text-xl",
  page: "text-2xl sm:text-3xl",
  /** Weights: medium (labels, buttons, badges), semibold (headings, table headers), bold (page title only). */
  weightLabel: "font-medium",
  weightHeading: "font-semibold",
  weightPage: "font-bold",
  /** Families: default font-sans; hasklig for code. */
  sans: "font-sans",
  code: "font-hasklig",
} as const;

/**
 * Icon style rule (approved 2026-12-15): Solar **bold-duotone** is the single house icon style, i.e. every Iconify class
 * matches `solar--*-bold-duotone` (e.g. `icon-[solar--settings-bold-duotone]`). Do not mix in -outline, -bold, -linear
 * or -broken variants. Pass the full literal class so Tailwind sees it. Sizes: sm/md/lg = 16/20/24px via `Icon`.
 */
export const iconStyle = "solar--*-bold-duotone" as const;
