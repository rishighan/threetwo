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

/**
 * Inline label / value pair (a label such as "ComicVine Id" beside its value): the label is `text-sm` muted, the value
 * `text-sm` medium in the primary colour, `gap-1.5` between them. Use `<dl>` / `<dt>` / `<dd>` for a list of pairs.
 * Replaces the old unstyled `<span className="tag">` pairs (2026-12-16).
 */
export const labelValue = {
  row: "flex flex-wrap items-center gap-1.5 text-sm",
  label: "text-sm text-slate-500 dark:text-slate-400",
  value: "text-sm font-medium text-slate-900 dark:text-white",
} as const;

/**
 * Backgrounds. `base` / `subtle` / `subtleStrong` / `page` are the older card and drawer surfaces (`page` is the drawer and
 * sliding-pane surface, `theme-*`). The rest is the app's ONE SURFACE LADDER (owner, 2026-12-16: the navbar, the search field
 * and the table header were three competing dark navies). Dark, darkest to lightest (all slate, no new colour):
 *   chrome   slate-800   the navbar: quiet app chrome, the darkest surface, a hairline border below it
 *   control  slate-700   form controls (Input, Select, search field): lighter than the chrome, darker than the page, read as inputs
 *   appPage  slate-600   the page (the `<body>`); rows and cards sit on it, they carry no fill of their own
 *   tableHead ~slate-550 slate-500 at 50% over the page: a tint LIGHTER than the rows, never darker than the navbar
 *   band     slate-500   the page header band (kept, unchanged)
 * Light: appPage white, chrome slate-100, tableHead slate-50, band slate-200, control white (slate-300 border).
 * Locked by `ui/__tests__/surfaceLadder.test.ts`.
 */
export const surface = {
  base: "bg-white dark:bg-slate-800",
  subtle: "bg-slate-50 dark:bg-slate-900/40",
  subtleStrong: "bg-slate-100 dark:bg-slate-700",
  page: "bg-theme-light-bg dark:bg-theme-dark-bg",
  /** The app page behind everything (matches `<body class="dark:bg-slate-600">` in index.html). */
  appPage: "bg-white dark:bg-slate-600",
  /** The page header band (Library, Volumes, ...). Kept as is. */
  band: "bg-slate-200 dark:bg-slate-500",
  /** App chrome (the navbar): quiet, one step off the page, hairline `chromeBorder` below. */
  chrome: "bg-slate-100 dark:bg-slate-800",
  chromeBorder: "border-b border-slate-200 dark:border-slate-500",
  /** Form controls: the approved control fill (see `forms/controlStyles`: slate-800 fill, slate-600 border in dark). */
  control: "bg-white dark:bg-slate-700",
  /** Table header: a faint tint off the row surface (lighter than the rows in dark), never the darkest block. */
  tableHead: "bg-slate-50 dark:bg-slate-500/50",
  /** Rows and cards sit on the page surface (no fill of their own). */
  row: "bg-white dark:bg-slate-600",
} as const;

/**
 * Table header cell recipe (every table in the app): xs semibold small caps, muted text that stays 4.5:1 on its tint
 * (slate-600 on slate-50; slate-200 on the dark tint, 4.8:1), a hairline border below. Add padding and alignment at the site.
 */
export const tableHead = {
  cell: "bg-slate-50 dark:bg-slate-500/50 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-200 border-b border-slate-200 dark:border-slate-500",
} as const;

/**
 * The ONE surface rule for every `react-sliding-pane` (Edit Metadata, Image Analysis, the ComicVine / Metron / GCD match drawers,
 * Potential Matches in Library), applied by `ui/layout/ThemedSlidingPane`. Same surface as the reconciler drawer (`surface.page`:
 * `theme-light-bg` / `theme-dark-bg`), `border.base`, `text.primary`.
 *
 * Why every value is an important (`!`) arbitrary variant: the library's stylesheet is unlayered (`.slide-pane { background: #fff }`,
 * `.slide-pane__header { background: #ebebeb }`) and beats Tailwind's layered utilities, and the library only accepts a class on
 * the pane itself, so the header and content are reached with `[&_.slide-pane\_\_header]:` (the backslashes keep Tailwind from turning the class's double underscore into spaces; they are `String.raw` so the scanned source and the runtime class are the same text). The old `@media (prefers-color-scheme: dark)`
 * pane colour followed the OS, not the app's class-based dark mode (`dark:` = `html.dark`), which is why a light page could carry a dark pane.
 * Each recipe carries a light value AND a `dark:` value (guard test `slidingPaneSurface.test.tsx`).
 */
export const slidingPaneSurface = {
  pane: "bg-theme-light-bg! text-slate-900 dark:bg-theme-dark-bg! dark:text-white",
  header:
    String.raw`[&_.slide-pane\_\_header]:bg-theme-light-bg! [&_.slide-pane\_\_header]:border-slate-200! [&_.slide-pane\_\_header]:text-slate-900 dark:[&_.slide-pane\_\_header]:bg-theme-dark-bg! dark:[&_.slide-pane\_\_header]:border-slate-700! dark:[&_.slide-pane\_\_header]:text-white`,
  content: String.raw`[&_.slide-pane\_\_content]:bg-theme-light-bg! [&_.slide-pane\_\_content]:text-slate-900 dark:[&_.slide-pane\_\_content]:bg-theme-dark-bg! dark:[&_.slide-pane\_\_content]:text-white`,
  /** Match drawers draw their own OverlayHeader and scroll their own body: the library's content box becomes a bare column. */
  bare: String.raw`[&_.slide-pane\_\_content]:flex! [&_.slide-pane\_\_content]:flex-col! [&_.slide-pane\_\_content]:overflow-hidden! [&_.slide-pane\_\_content]:p-0!`,
} as const;

/**
 * The faint shade of a row that needs a decision (the reconciler's unresolved conflicts), in the same amber as the
 * row's left rule and Conflict badge: a left-to-right gradient, 7% amber on light / 10% on dark at the left edge,
 * about 3% (4% dark) at the middle, fading to transparent only at the right edge, so it travels the full row width.
 * Text contrast is unaffected (the shade never exceeds 10% alpha).
 */
export const conflictShade = "bg-linear-to-r from-amber-500/[0.07] via-amber-500/[0.03] to-transparent dark:from-amber-500/10 dark:via-amber-500/[0.04]";

/**
 * Plain text in the conflict colour (the reconciler's "N conflicts" status): the same amber hue as the Conflict badge fill
 * (`Badge` warning: amber-700 light / amber-400 dark), used as text colour. amber-700 is darker than the row rule's amber-600
 * because amber-600 text is only about 3.2:1 on the light page; amber-700 is about 5:1, and amber-400 on the dark page is far above 4.5:1.
 */
export const conflictText = "text-amber-700 dark:text-amber-400";

/** Borders (`control` is for form controls). */
export const border = {
  base: "border-slate-200 dark:border-slate-700",
  control: "border-slate-300 dark:border-slate-600",
} as const;

/**
 * Status colours: red / amber / blue / green (tinted background + readable text).
 * This is the BANNER recipe (alerts, callouts, full-width messages). Chips use `statusSoft` below.
 */
export const status = {
  danger: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  success: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
} as const;

/**
 * Dismiss button colours on a tinted banner (pass as `IconButton` `colorClassName`, size md): the banner's own title text
 * colour (red / amber / blue / green 800 on the light tint, 300 on the dark tint, both above 4.5:1), a 10% current-colour wash on hover (visible on both the 50 and the 100 tints) and a ring in the tone's hue on keyboard focus.
 */
export const bannerDismiss = {
  danger: "text-red-800 hover:bg-current/10 focus-visible:ring-red-700 dark:text-red-300 dark:focus-visible:ring-red-300",
  warning: "text-amber-800 hover:bg-current/10 focus-visible:ring-amber-700 dark:text-amber-300 dark:focus-visible:ring-amber-300",
  info: "text-blue-800 hover:bg-current/10 focus-visible:ring-blue-700 dark:text-blue-300 dark:focus-visible:ring-blue-300",
  success: "text-green-800 hover:bg-current/10 focus-visible:ring-green-700 dark:text-green-300 dark:focus-visible:ring-green-300",
} as const;

/**
 * Status colours for CHIPS (Badge and Pill), soft emphasis, plus a `neutral` tone. Brighter dark fills than `status`
 * so a chip stays visible on slate-500 cards; the dark neutral is pale (slate-400, 6.79:1 text) on purpose.
 * Tinted tones are blue/green/amber/red; `status` is the banner recipe.
 */
export const statusSoft = {
  neutral: "bg-slate-100 text-slate-800 dark:bg-slate-400 dark:text-slate-900",
  info: "bg-blue-100 text-blue-800 dark:bg-blue-600/50 dark:text-blue-50",
  success: "bg-green-100 text-green-800 dark:bg-green-600/50 dark:text-green-50",
  warning: "bg-amber-100 text-amber-800 dark:bg-amber-600/50 dark:text-amber-50",
  danger: "bg-red-100 text-red-800 dark:bg-red-600/50 dark:text-red-50",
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

/**
 * Metadata source identity colours, for ONE job only (owner, 2026-12-16: "the colours need to be applied
 * intelligently"): marking which source a side-by-side column is, as the 2px underline of its column header in the reconciler. Value cells carry
 * no source colour (owner, 2026-12-16: no accent colours around the input fields). Never dots, fills or general UI. Brand colours for the four
 * providers; ComicInfo.xml and the local file are local metadata and share one neutral slate. Colour is never the only
 * carrier: the logo / glyph + name say the same thing.
 */
export const sourceMark = {
  comicvine: "bg-comicvine",
  metron: "bg-metron",
  locg: "bg-locg",
  gcd: "bg-gcd",
  comicinfo: "bg-slate-500 dark:bg-slate-300",
  local: "bg-slate-500 dark:bg-slate-300",
} as const;

/**
 * One Solar bold-duotone glyph per metadata source, keyed like `sourceMark`. Providers use their logo where one exists
 * (the glyph is the fallback, and the Match panel's source tabs use it); local metadata (ComicInfo.xml, the local file)
 * uses the document glyph, always beside its written name. Literal classes so the Tailwind Iconify plugin sees them;
 * render with `Icon` (size `sm` or `inline`).
 *   (ComicVine has none: it is always its real logo, `SourceMark`)
 *   Metron  planet          gcd  database
 *   locg       calendar-mark    comicinfo, local  document-text
 */
export const sourceGlyph = {
  metron: "icon-[solar--planet-bold-duotone]",
  gcd: "icon-[solar--database-bold-duotone]",
  locg: "icon-[solar--calendar-mark-bold-duotone]",
  comicinfo: "icon-[solar--document-text-bold-duotone]",
  local: "icon-[solar--document-text-bold-duotone]",
} as const;

/** Theme heading/accent tokens. */
export const theme = {
  heading: "text-theme-light-heading dark:text-theme-dark-heading",
  accent: "bg-theme-light-accent dark:bg-theme-dark-accent",
} as const;

/** Type scale: xs labels/badges/table headers, sm body and controls, base compact section/group heading, lg/xl section headings, 2xl-3xl page title. */
export const type = {
  label: "text-xs",
  body: "text-sm",
  /** 16px compact section heading / group heading (owner 2026-12-16: "add it to the scale"); `SectionHeading size="sm"`. */
  sectionXs: "text-base",
  sectionSm: "text-lg",
  section: "text-xl",
  page: "text-2xl sm:text-3xl",
  /** Big number in stat cards (owner 2026-12-16: "add it to scale"): 36px semibold, tabular figures so digits line up. */
  stat: "text-4xl font-semibold tabular-nums",
  /** Weights: medium (labels, buttons, badges), semibold (headings, table headers), bold (page title only). */
  weightLabel: "font-medium",
  weightHeading: "font-semibold",
  weightPage: "font-bold",
  /** Families: default font-sans; hasklig for code. */
  sans: "font-sans",
  code: "font-hasklig",
} as const;

/**
 * Icon style rule (approved 2026-12-15, arrows amended 2026-12-16): Solar **bold-duotone** is the house icon style, i.e.
 * every Iconify class matches `solar--*-bold-duotone` (e.g. `icon-[solar--settings-bold-duotone]`), EXCEPT arrows and
 * chevrons (names with `arrow`, `chevron`, `sort`), which must be `-linear` ("arrows are linear", owner: "use linear
 * everywhere"). Do not mix in -outline, -bold or -broken variants. Pass the full literal class so Tailwind sees it. Sizes: sm/md/lg = 16/20/24px, inline 18px, xl 40px (placeholder glyphs) via `Icon`.
 */
export const iconStyle = "solar--*-bold-duotone" as const;
