import React, { ReactElement, useCallback, useState } from "react"
import { SourceKey, SOURCE_LABELS, ReconcilerState, CanonicalRecord } from "./useReconciler"
import cvLogo from "../../../../../assets/img/cvlogo.svg"
import locgLogo from "../../../../../assets/img/locglogo.svg"
import gcdLogo from "../../../../../assets/img/gcd_logo.png"
import metronLogo from "../../../../../assets/img/metron_logo.png"
import { Badge, Icon, PublisherLogo, cx, resolvePublisher } from "../../../../ui/primitives"
import { border, sourceGlyph, sourceMark, surface, text, type } from "../../../../ui/foundations"

/**
 * Abbreviated source names for the quiet source markers next to values.
 */
export const SOURCE_SHORT: Record<SourceKey, string> = {
  comicvine: "CV",
  metron: "Metron",
  gcd: "GCD",
  locg: "LoCG",
  comicInfo: "XML",
  inferredMetadata: "Local",
}

/**
 * Source colour mark for each source (foundations.sourceMark): the brand colour for ComicVine / Metron / GCD / LoCG,
 * neutral marks for ComicInfo.xml (filled) and the local file (hollow).
 */
export const SOURCE_MARK: Record<SourceKey, string> = {
  comicvine: sourceMark.comicvine,
  metron: sourceMark.metron,
  gcd: sourceMark.gcd,
  locg: sourceMark.locg,
  comicInfo: sourceMark.comicinfo,
  inferredMetadata: sourceMark.local,
}

/** Solar bold-duotone glyph for each source (foundations.sourceGlyph): shape beside the dot's colour. */
export const SOURCE_GLYPH: Record<SourceKey, string> = {
  comicvine: sourceGlyph.comicvine,
  metron: sourceGlyph.metron,
  gcd: sourceGlyph.gcd,
  locg: sourceGlyph.locg,
  comicInfo: sourceGlyph.comicinfo,
  inferredMetadata: sourceGlyph.local,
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

/**
 * Filter modes for the reconciler view.
 * - all: every field (identical fields collapsed per group)
 * - conflicts: scalar fields whose sources disagree and that have no chosen value yet (they block Save)
 * - changed: fields whose sources disagree (resolved or not)
 */
export type FilterMode = "all" | "conflicts" | "changed"

/**
 * How the drawer lays out a scalar field. Both views share the same state, selection model, groups, filter and
 * matching-fields collapse; only the row layout differs.
 * - side-by-side: one column per source (header row names the sources), the selectable values aligned across rows
 * - merged: the chosen value stated plainly, then the per-source alternates
 */
export type ReconcilerView = "side-by-side" | "merged"

/** localStorage key of the user's preferred view. */
export const RECONCILER_VIEW_KEY = "reconciler.view"

/** The default view: the owner's original layout. */
export const DEFAULT_RECONCILER_VIEW: ReconcilerView = "side-by-side"

/** Read the persisted view; anything unknown (or no storage) falls back to the default. */
export function readReconcilerView(): ReconcilerView {
  try {
    const stored = window.localStorage.getItem(RECONCILER_VIEW_KEY)
    return stored === "merged" || stored === "side-by-side" ? stored : DEFAULT_RECONCILER_VIEW
  } catch {
    return DEFAULT_RECONCILER_VIEW
  }
}

/** The view preference, persisted to localStorage on every change. */
export function useReconcilerView(): [ReconcilerView, (view: ReconcilerView) => void] {
  const [view, setViewState] = useState<ReconcilerView>(readReconcilerView)
  const setView = useCallback((next: ReconcilerView) => {
    setViewState(next)
    try {
      window.localStorage.setItem(RECONCILER_VIEW_KEY, next)
    } catch {
      // storage unavailable (private mode, quota): the choice still applies for this session
    }
  }, [])
  return [view, setView]
}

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
 * Ordering tier inside a group: 0 = scalar values differ (a decision), 1 = list differs, 2 = identical.
 */
export function fieldTier(fieldState: FieldState): 0 | 1 | 2 {
  if (!fieldDiffers(fieldState)) return 2
  return fieldState.kind === "scalar" ? 0 : 1
}

/**
 * Whether a field is shown under the current filter.
 */
export function shouldShowField(fieldState: FieldState, filter: FilterMode): boolean {
  if (filter === "all") return true
  if (filter === "conflicts") return isFieldUnresolved(fieldState)
  return fieldDiffers(fieldState)
}

/** Counts for the one-line status under the drawer title. */
export interface ReconcilerSummary {
  /** Fields whose sources disagree */
  differ: number
  /** Fields that still need a value (they block Save) */
  conflicts: number
  /** Fields that will be written to the canonical record */
  selected: number
}

export function summarize(
  state: ReconcilerState,
  unresolvedCount: number,
  canonicalRecord: CanonicalRecord,
): ReconcilerSummary {
  return {
    differ: Object.values(state).filter(fieldDiffers).length,
    conflicts: unresolvedCount,
    selected: Object.keys(canonicalRecord).length,
  }
}

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`

/** "12 fields differ · 3 conflicts · 28 selected" */
export function summaryLine({ differ, conflicts, selected }: ReconcilerSummary): string {
  return [
    `${plural(differ, "field", "fields")} ${differ === 1 ? "differs" : "differ"}`,
    plural(conflicts, "conflict", "conflicts"),
    `${selected} selected`,
  ].join(" · ")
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
 *   group heading  SectionHeading level 3           text-lg semibold slate-700 / slate-200 (count: text-xs muted)
 *                  (SectionHeading's own classes; text-base is not in the approved type scale, see Decisions)
 *   controls       ChoiceChip size="sm", Button sm  text-xs (group labels "View" / "Filter" / "Use all from": meta)
 *   label          field name                       text-sm medium   slate-700 / slate-300
 *   value          chosen value, side-by-side cell  text-sm regular  slate-900 / white
 *   altValue       merged alternate card value      text-sm regular  muted (selected card: slate-700 / slate-200)
 *   meta           source names, "from X", counts   text-xs          slate-500 / slate-400
 *   (the ComicInfo key is not shown; it is the label's `title` tooltip)
 * No other sizes in the reconciler (enforced by a test).
 */
export const reconcilerType = {
  label: `${type.body} ${type.weightLabel} text-slate-700 dark:text-slate-300`,
  value: `${type.body} font-normal ${text.primary}`,
  meta: `${type.label} ${text.muted}`,
} as const

/**
 * Inset shared by every field row and the side-by-side column headers: room for the conflict rule on the left, kept
 * on every row (transparent when resolved) so columns stay aligned.
 */
export const ROW_INSET = "border-l-2 pl-3"

/**
 * The quiet left rule of a row that still needs a value (paired with the Conflict badge; never colour alone).
 * Resolved rows repeat `dark:` transparent because the row's `dark:border-slate-700` (all sides) would otherwise win.
 */
export function rowRuleClass(isUnresolved: boolean): string {
  return isUnresolved ? "border-l-amber-600 dark:border-l-amber-400" : "border-l-transparent dark:border-l-transparent"
}

// ── Class recipes ─────────────────────────────────────────────────────────────

/**
 * Selected look of a value option, the same in both views (side-by-side cell and merged alternate card): a 2px slate
 * edge (border + inset ring), a slate tint and a check glyph in the option; `aria-pressed="true"` carries it for AT.
 */
export const OPTION_SELECTED = "border-slate-700 ring-1 ring-inset ring-slate-700 bg-slate-100 dark:border-slate-300 dark:ring-slate-300 dark:bg-slate-700"

/**
 * A selectable value from one source (merged alternate card or side-by-side cell). Value text is text-sm. Selected:
 * `OPTION_SELECTED` (+ check glyph, rendered by the option). Unselected: a quiet hairline box with no fill.
 *
 * @param isSelected - Whether this source's value is the chosen one
 * @param fitContent - Shrink-wrap (image cells) instead of filling the column
 * @param quiet - Merged alternates: the chosen value is stated above, so unselected cards are muted. Side-by-side
 *   cells ARE the values, so they use the value colour.
 * @param inline - Side-by-side cells: value and check glyph on one line (no source line above the value)
 */
export function getOptionClasses(isSelected: boolean, fitContent = false, quiet = true, inline = false): string {
  const layout = inline ? "flex-row items-center justify-between gap-2" : "flex-col gap-0.5"
  const base = `${fitContent ? "w-fit" : "w-full"} flex min-w-0 ${layout} text-left ${type.body} font-normal px-2 py-1.5 rounded-md border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:focus-visible:ring-slate-300`
  if (isSelected) {
    return `${base} ${OPTION_SELECTED} ${quiet ? text.secondary : text.primary}`
  }
  return `${base} ${border.base} ${quiet ? text.muted : text.secondary} hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700/50`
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
 * Outline every swatch carries: slate-500 / dark slate-300 keeps the mark's edge at >= 3:1 against the light and dark
 * surfaces even where the brand colour does not (ComicVine and GCD on light, Metron on dark).
 */
const SWATCH_EDGE = "ring-1 ring-inset ring-slate-500 dark:ring-slate-300"

/** The source's colour mark: a small decorative dot (10px). Always placed next to the written source name. */
export function SourceSwatch({ source, className }: { source: SourceKey; className?: string }): ReactElement {
  return (
    <span
      aria-hidden="true"
      data-swatch={source}
      className={cx("inline-block h-2.5 w-2.5 shrink-0 rounded-full", SOURCE_MARK[source], SWATCH_EDGE, className)}
    />
  )
}

/** The source's glyph (shape; the dot is its colour). Decorative: the name is always written beside it. */
export function SourceGlyph({ source }: { source: SourceKey }): ReactElement {
  return <Icon icon={SOURCE_GLYPH[source]} size="sm" className="opacity-80" />
}

/** Dot + glyph + the source's name ("● ▯ ComicVine"); `short` uses the abbreviation. Inherits the text style. */
export function SourceName({ source, short = false }: { source: SourceKey; short?: boolean }): ReactElement {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <SourceSwatch source={source} />
      <span data-glyph={source} className="inline-flex shrink-0">
        <SourceGlyph source={source} />
      </span>
      <span className="truncate">{short ? SOURCE_SHORT[source] : SOURCE_LABELS[source]}</span>
    </span>
  )
}

// ── Publisher values ──────────────────────────────────────────────────────────

/**
 * Whether a field's values are publisher names that get a logo: `publisher` always; `imprint` only when the value is
 * a publisher the logo map knows (an imprint such as "Black Label" stays plain text).
 */
export function isPublisherValue(fieldKey: string, value: string | undefined): boolean {
  if (!value) return false
  if (fieldKey === "publisher") return true
  return fieldKey === "imprint" && resolvePublisher(value) !== null
}

/**
 * Raw values that need their text written under the logo: they differ textually from another value in the same row
 * yet resolve to the same publisher ("IDW Publishing" vs "IDW"), so the logo alone could not tell them apart.
 */
export function publisherCollisions(values: readonly string[]): Set<string> {
  const out = new Set<string>()
  for (const a of values) {
    const idA = resolvePublisher(a)?.id
    if (!idA) continue
    if (values.some((b) => b !== a && resolvePublisher(b)?.id === idA)) out.add(a)
  }
  return out
}

/**
 * A publisher value as its logo alone (md, transparent, name fallback). The logo is hidden from assistive tech and the
 * wrapper carries the exact raw text as its `title`; the caller keeps the raw value in an sr-only name. When `showRaw`
 * is set (two spellings resolve to one logo) the raw text sits under the logo in a small muted line.
 */
export function PublisherValue({ value, showRaw = false }: { value: string; showRaw?: boolean }): ReactElement {
  return (
    <span title={value} data-publisher-value="true" className="flex min-w-0 flex-col items-start gap-0.5">
      <span aria-hidden="true" className="max-w-full">
        <PublisherLogo name={value} size="md" />
      </span>
      {showRaw && (
        <span aria-hidden="true" data-testid="publisher-raw" className={`max-w-full truncate ${reconcilerType.meta}`}>
          {value}
        </span>
      )}
    </span>
  )
}
