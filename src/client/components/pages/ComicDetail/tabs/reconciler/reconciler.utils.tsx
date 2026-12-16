import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS, ReconcilerState, CanonicalRecord } from "./useReconciler"
import cvLogo from "../../../../../assets/img/cvlogo.svg"
import locgLogo from "../../../../../assets/img/locglogo.svg"
import gcdLogo from "../../../../../assets/img/gcd_logo.png"
import metronLogo from "../../../../../assets/img/metron_logo.png"
import cvMark from "../../../../../assets/sources/cv.svg"
import locgMark from "../../../../../assets/sources/locg.svg"
import gcdMark from "../../../../../assets/sources/gcd.svg"
import metronMark from "../../../../../assets/sources/metron.svg"
import { Badge, cx } from "../../../../ui/primitives"
import { border, conflictShade, sourceGlyph, sourceMark, surface, text, type } from "../../../../ui/foundations"

/** The short plain word shown beside the document glyph, only for the two sources without a logo (sm / md). */
export const SOURCE_WORD: Partial<Record<SourceKey, { sm: string; md: string }>> = {
  comicInfo: { sm: "ComicInfo", md: "ComicInfo" },
  inferredMetadata: { sm: "Local", md: "Local file" },
}

/**
 * Identity colour of each source (foundations.sourceMark), used for one job only: the 2px accent on the selected value
 * and the side-by-side column underline. Brand colours for the providers, one neutral slate for local metadata.
 */
export const SOURCE_MARK: Record<SourceKey, string> = {
  comicvine: sourceMark.comicvine,
  metron: sourceMark.metron,
  gcd: sourceMark.gcd,
  locg: sourceMark.locg,
  comicInfo: sourceMark.comicinfo,
  inferredMetadata: sourceMark.local,
}

/** Solar bold-duotone glyph for each source (foundations.sourceGlyph): local metadata's mark, a provider's fallback. */
export const SOURCE_GLYPH: Record<SourceKey, string> = {
  comicvine: sourceGlyph.comicvine,
  metron: sourceGlyph.metron,
  gcd: sourceGlyph.gcd,
  locg: sourceGlyph.locg,
  comicInfo: sourceGlyph.comicinfo,
  inferredMetadata: sourceGlyph.local,
}

/** The provider logos (reconciler `SourceMark`); local metadata has none and uses its document glyph. */
export const SOURCE_LOGO: Partial<Record<SourceKey, string>> = {
  comicvine: cvMark,
  metron: metronMark,
  gcd: gcdMark,
  locg: locgMark,
}

/**
 * The provider logos are monochrome single-path SVGs (`assets/sources/<id>.svg`, `fill="currentColor"`) drawn through a CSS mask,
 * like the publisher logos: transparent, in the surrounding text colour. Width / height of each file's viewBox, so the mark can
 * reserve its width.
 */
export const SOURCE_LOGO_ASPECT: Partial<Record<SourceKey, number>> = {
  comicvine: 450.8 / 381.8,
  metron: 569 / 617,
  gcd: 763 / 536,
  locg: 1219 / 240,
}

/**
 * Icon/logo for each source. Values starting with "icon-[" are Iconify classes; everything else is an imported logo
 * image. Used by the source chips in VolumeInformation.tsx.
 */
export const SOURCE_ICONS: Record<SourceKey, string> = {
  comicvine: cvLogo,
  locg: locgLogo,
  comicInfo: "icon-[solar--file-text-bold-duotone]",
  metron: metronLogo,
  gcd: gcdLogo,
  inferredMetadata: "icon-[solar--file-text-bold-duotone]",
}

/**
 * Background colour for the source chips in VolumeInformation.tsx (not used inside the drawer).
 */
export const SOURCE_BG_COLORS: Record<SourceKey, string> = {
  comicvine: "bg-[#f0faf5] dark:bg-[#1a3d2e]",
  locg: "bg-[#fff5f0] dark:bg-[#3d2a1a]",
  metron: "bg-[#f0f3ff] dark:bg-[#1a2440]",
  gcd: "bg-[#fdf8f0] dark:bg-[#3d3520]",
  comicInfo: "bg-slate-50 dark:bg-slate-700",
  inferredMetadata: "bg-slate-50 dark:bg-slate-700",
}

/**
 * Canonical ordering for source columns in the reconciler UI.
 */
export const SOURCE_ORDER: SourceKey[] = [
  "comicvine",
  "metron",
  "gcd",
  "locg",
  "comicInfo",
  "inferredMetadata",
]

type FieldState = ReconcilerState[string]

// ── Field classification (pure, read-only over the hook state) ───────────────

/**
 * True when the sources disagree on this field: a scalar with more than one distinct value, or an array / credits
 * field whose merged items come from more than one source. Static for a given drawer session (it does not depend on
 * what the user picked), so rows never reorder while the user works.
 */
export function fieldDiffers(fieldState: FieldState): boolean {
  if (fieldState.kind === "scalar") {
    return new Set(fieldState.candidates.map((c) => c.value)).size > 1
  }
  if (fieldState.kind === "array" || fieldState.kind === "credits") {
    return new Set(fieldState.items.map((i) => i.source)).size > 1
  }
  return false
}

/**
 * True when a scalar field has competing candidates and nothing chosen (same rule as the hook's `unresolvedCount`).
 */
export function isFieldUnresolved(fieldState: FieldState): boolean {
  return (
    fieldState.kind === "scalar" &&
    fieldState.candidates.length > 1 &&
    fieldState.selectedSource === null &&
    fieldState.userValue === undefined
  )
}

/**
 * True when no source has anything for the field: a list / credits row with no items ("No data"). Such rows are drawn
 * lighter and thinner (`reconcilerType.emptyLabel` / `emptyValue`, `EMPTY_ROW_PADDING`) but stay visible.
 */
export function isFieldEmpty(fieldState: FieldState): boolean {
  return (fieldState.kind === "array" || fieldState.kind === "credits") && fieldState.items.length === 0
}

/**
 * Ordering tier inside a group: 0 = scalar values differ (a decision), 1 = list differs, 2 = identical.
 */
export function fieldTier(fieldState: FieldState): 0 | 1 | 2 {
  if (!fieldDiffers(fieldState)) return 2
  return fieldState.kind === "scalar" ? 0 : 1
}

/** Counts for the one-line status under the drawer title. */
export interface ReconcilerSummary {
  /** Fields whose sources disagree */
  differ: number
  /** Fields that still need a value (they block Save) */
  conflicts: number
}

export function summarize(state: ReconcilerState, unresolvedCount: number): ReconcilerSummary {
  return {
    differ: Object.values(state).filter(fieldDiffers).length,
    conflicts: unresolvedCount,
  }
}

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`

/**
 * The drawer's one status line (header; the live region): just the conflict count, "3 conflicts" ("1 conflict"), or "Ready to save"
 * when none remain. The number of differing fields is not shown.
 */
export function summaryLine({ conflicts }: ReconcilerSummary): string {
  return conflicts > 0 ? plural(conflicts, "conflict", "conflicts") : "Ready to save"
}

/**
 * The comic's name as it will be saved: "Series #Issue", else the title, else a neutral fallback.
 */
export function comicIdentity(record: CanonicalRecord): string {
  const str = (key: string): string => {
    const v = record[key]?.value
    return typeof v === "string" || typeof v === "number" ? String(v).trim() : ""
  }
  const series = str("series")
  const issue = str("issueNumber")
  if (series) return issue ? `${series} #${issue}` : series
  return str("title") || "Untitled comic"
}

// ── Type roles ────────────────────────────────────────────────────────────────

/**
 * The drawer's type scale, one recipe per role (foundations `type` / `text`). The VALUE is the most prominent text in
 * its row: same size as the label, regular weight, but the strongest colour; the label is a step quieter in colour.
 *   title          SectionHeading level 2           text-xl semibold slate-700 / slate-200
 *   group heading  SectionHeading level 3 size sm   text-base semibold slate-700 / slate-200 (no count)
 *                  (SectionHeading's own classes; 16px is in the approved scale as `type.sectionXs`, see Decisions)
 *   controls       Button sm                        text-xs (column-header "Use all")
 *   label          field name                       text-sm medium   slate-700 / slate-300
 *   value          list summary line                text-sm regular  slate-900 / white
 *   (side-by-side cells are text-sm: slate-700 / 200, selected slate-900 / white; matching rows muted)
 *   meta           source names, "from X", hints    text-xs          slate-500 / slate-400
 *   (the ComicInfo key is never shown, not even as a tooltip)
 * Three levels of weight: title / group heading + labels / values; the Conflict badge is the only emphasis.
 * No other sizes in the reconciler (enforced by a test).
 */
export const reconcilerType = {
  label: `${type.body} ${type.weightLabel} text-slate-700 dark:text-slate-300`,
  value: `${type.body} font-normal ${text.primary}`,
  meta: `${type.label} ${text.muted}`,
  /** A source's short name (column header): one size, weight and colour everywhere. */
  sourceWord: `${type.label} ${type.weightLabel} ${text.secondary}`,
  /**
   * A row with no data in any source: same roles (label text-sm medium, "No data" text-xs) in a lighter
   * colour, slate-500 in both themes: 4.25:1 on the light page (#f1f2f3) and 3.24:1 on the dark page (#20252d), both
   * above the 3:1 floor for non-essential text. (slate-400 on light is 2.29:1 and slate-600 on dark 2.03:1: too faint.)
   */
  emptyLabel: `${type.body} ${type.weightLabel} text-slate-500 dark:text-slate-500`,
  emptyValue: `${type.label} text-slate-500 dark:text-slate-500`,
} as const

/** Vertical padding of a normal row (`py-3`) and of an empty row (about half). */
export const ROW_PADDING = "py-3"
export const EMPTY_ROW_PADDING = "py-1.5"

/**
 * Inset shared by every field row and the side-by-side column headers: room for the conflict rule on the left, kept
 * on every row (transparent when resolved) so columns stay aligned.
 */
export const ROW_INSET = "border-l-2 pl-3"

/**
 * The quiet left rule of a row that still needs a value (paired with the Conflict badge; never colour alone), plus its
 * faint amber gradient shade (`foundations.conflictShade`). Conflict = amber rule + badge + faint gradient; no other row is tinted.
 * Resolved rows repeat `dark:` transparent because the row's `dark:border-slate-700` (all sides) would otherwise win.
 */
export function rowRuleClass(isUnresolved: boolean): string {
  return isUnresolved
    ? `border-l-amber-600 dark:border-l-amber-400 ${conflictShade}`
    : "border-l-transparent dark:border-l-transparent"
}

// ── Class recipes ─────────────────────────────────────────────────────────────

/**
 * Selected look of a value option (a source cell): a 2px slate
 * edge (border + inset ring), a slate tint and a check glyph in the option; `aria-pressed="true"` carries it for AT.
 */
export const OPTION_SELECTED = "border-slate-700 ring-1 ring-inset ring-slate-700 bg-slate-100 dark:border-slate-300 dark:ring-slate-300 dark:bg-slate-700"

/**
 * A selectable value from one source (a side-by-side cell). Value text is text-sm, value and check glyph on one line.
 * Selected: `OPTION_SELECTED` (+ check glyph, rendered by the option). Unselected: a quiet hairline box with no fill.
 *
 * @param isSelected - Whether this source's value is the chosen one
 * @param fitContent - Shrink-wrap (image cells) instead of filling the column
 * @param bare - Every source agrees (matching row): muted text and unselected options drop their hairline box, so the row reads lighter
 */
export function getOptionClasses(isSelected: boolean, fitContent = false, bare = false): string {
  const base = `relative ${fitContent ? "w-fit" : "w-full"} flex min-w-0 flex-row items-start justify-between gap-2 text-left ${type.body} font-normal px-2 py-1.5 rounded-md border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:focus-visible:ring-slate-300`
  if (isSelected) {
    return `${base} ${OPTION_SELECTED} ${bare ? text.secondary : text.primary}`
  }
  return `${base} ${bare ? "border-transparent" : border.base} ${bare ? text.muted : text.secondary} hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/50`
}

/**
 * A kept / dropped list item (array chip or credit line).
 */
export function getItemClasses(selected: boolean): string {
  const base = `inline-flex items-center rounded-md border px-2 py-1 ${type.body} transition-colors select-none`
  if (selected) return `${base} ${border.base} ${surface.base}`
  return `${base} border-dashed ${border.base} ${text.muted}`
}

// ── Reusable bits ─────────────────────────────────────────────────────────────

/**
 * The conflict marker's text half: one compact warning Badge (glyph + the word), sized to the label line (Badge sm is
 * 20px high, the text-sm label line is 20px). The row adds a quiet amber left rule (`rowRuleClass`). Never colour alone.
 */
export function ConflictWarning(): ReactElement {
  return (
    <Badge size="sm" tone="warning" icon="icon-[solar--danger-triangle-bold-duotone]" className="w-fit shrink-0">
      Conflict
    </Badge>
  )
}

/**
 * The selected value's source accent: a 2px bar on the option's left edge in the source's identity colour
 * (`SOURCE_MARK`). The only place a source colour appears on a value; decorative (the check glyph, the selected edge
 * and `aria-pressed` carry the state, the column header / logo carries the name).
 */
export function SourceAccent({ source }: { source: SourceKey }): ReactElement {
  return (
    <span
      aria-hidden="true"
      data-accent={source}
      className={cx("pointer-events-none absolute inset-y-0 left-0 w-0.5 rounded-l-md", SOURCE_MARK[source])}
    />
  )
}

/**
 * What a Volume value is, so a ComicVine volume id is not mistaken for a start year: a 4-digit number from 1900 to 2100 is a
 * "year"; any other whole number from ComicVine or Metron is a "volume id"; anything else (other sources, text) gets no label.
 * Display only; it never changes which values conflict.
 */
export function describeVolumeValue(value: string | null | undefined, source: SourceKey): "year" | "volume id" | null {
  const v = (value ?? "").trim()
  if (!/^\d+$/.test(v)) return null
  if (v.length === 4 && Number(v) >= 1900 && Number(v) <= 2100) return "year"
  return source === "comicvine" || source === "metron" ? "volume id" : null
}
