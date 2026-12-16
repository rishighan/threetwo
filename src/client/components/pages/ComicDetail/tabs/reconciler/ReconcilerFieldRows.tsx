import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { Checkbox } from "../../../../ui/forms"
import { Icon, cx } from "../../../../ui/primitives"
import { surface, text, type } from "../../../../ui/foundations"
import type { FieldConfig } from "./reconciler.fieldConfig"
import {
  getOptionClasses,
  getItemClasses,
  ConflictWarning,
  ReconcilerView,
  SOURCE_MARK,
  SourceAccent,
  ROW_INSET,
  PublisherValue,
  isPublisherValue,
  publisherCollisions,
  reconcilerType,
} from "./reconciler.utils"
import { SourceMark } from "./SourceMark"

/*
 * Two views share these rows (see ReconcilerView):
 *   side-by-side: label | one cell per source, aligned under the source column headers (SourceColumnHeaders)
 *   merged: the row reads left to right in three steps of decreasing weight:
 *   label (strong)  ->  the value that will be saved (prominent, source as a small muted marker)
 *                   ->  the alternatives, one per source (quiet, aligned in source columns, one selected state).
 * The only loud element is the conflict marker (Badge on the label's single line + quiet amber left rule on the row);
 * an unresolved side-by-side row adds a quiet "Pick one" hint under the label. A picked value has OPTION_SELECTED + a check.
 * Type roles: see `reconcilerType` (label text-sm medium, value text-sm regular strongest colour, meta text-xs muted).
 */

// ── Row label ──────────────────────────────────────────────────────────────────

/** Id of a row's label; the row wrapper in ReconcilerBody points `aria-labelledby` at it. */
export const reconcilerLabelId = (fieldKey: string): string => `reconciler-${fieldKey}-label`

/**
 * Label column. Line 1 is always ONE line: the field name (truncates if it must, full name and ComicInfo key in its
 * `title` tooltip) and the conflict badge (`shrink-0`, never wraps under the name). Line 2 is an optional quiet hint
 * ("Pick one" on an unresolved row). The ComicInfo key is not shown in the default view.
 */
function RowLabel({
  fieldKey,
  fieldConfig,
  hint,
  children,
}: {
  fieldKey: string
  fieldConfig: FieldConfig
  /** Quiet second line, e.g. "Pick one" when a conflict has no value yet */
  hint?: string
  children?: React.ReactNode
}): ReactElement {
  const tooltip = fieldConfig.comicInfoKey
    ? `${fieldConfig.label} (ComicInfo: ${fieldConfig.comicInfoKey})`
    : fieldConfig.label
  return (
    <div className="flex min-w-0 flex-col items-start gap-1 pr-2">
      <div data-testid="reconciler-label-line" className="flex w-full min-w-0 flex-nowrap items-center gap-x-2">
        <span id={reconcilerLabelId(fieldKey)} title={tooltip} className={`${reconcilerType.label} min-w-0 truncate`}>
          {fieldConfig.label}
        </span>
        {children}
      </div>
      {hint && (
        <span data-testid="reconciler-pick-hint" className={reconcilerType.meta}>
          {hint}
        </span>
      )}
    </div>
  )
}

/** Small muted source marker ("from [logo]"): meta text around the source's `SourceMark`. */
function SourceMarker({ children, testId }: { children: React.ReactNode; testId?: string }): ReactElement {
  return (
    <span data-testid={testId} className={`inline-flex flex-wrap items-center gap-x-1.5 ${reconcilerType.meta}`}>
      {children}
    </span>
  )
}

// ── Scalar fields ──────────────────────────────────────────────────────────────

interface ScalarCandidate {
  readonly source: SourceKey
  readonly value: string
}

/** One alternate value from one source: a pressable option (aria-pressed marks the chosen one). */
function ValueOption({
  candidate,
  isSelected,
  fieldConfig,
  onClick,
  showSource = true,
  quiet = true,
  publisher = false,
  showRaw = false,
}: {
  candidate: ScalarCandidate
  isSelected: boolean
  fieldConfig: FieldConfig
  onClick: () => void
  /** The value is a publisher name: shown as its logo (the raw text stays in the accessible name) */
  publisher?: boolean
  /** Write the raw text under the logo (two spellings in this row resolve to the same logo) */
  showRaw?: boolean
  /** Name the source inside the card (merged view); the side-by-side column header names it instead */
  showSource?: boolean
  /** Muted unselected text (merged alternates); false for side-by-side cells, which are the values themselves */
  quiet?: boolean
}): ReactElement {
  const isImage = fieldConfig.renderAs === "image"
  const isLongtext = fieldConfig.renderAs === "longtext"
  // Side-by-side cells: the column header names the source, so the check sits at the end of the value's own line.
  const inline = !showSource
  const check = <Icon icon="icon-[solar--check-circle-bold-duotone]" size="sm" className={`shrink-0 ${text.secondary}`} />

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      data-selected={isSelected || undefined}
      className={getOptionClasses(isSelected, isImage, quiet, inline)}
    >
      {!inline && (showSource || isSelected) && (
        <span aria-hidden="true" className={`flex items-center gap-1.5 ${reconcilerType.meta}`}>
          {showSource && <SourceMark source={candidate.source} />}
          {isSelected && check}
        </span>
      )}
      <span className="sr-only">{SOURCE_LABELS[candidate.source]}: </span>
      {isImage ? (
        <img
          src={candidate.value}
          alt={`cover from ${SOURCE_LABELS[candidate.source]}`}
          className={`h-28 w-auto object-contain rounded ${surface.subtleStrong}`}
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = "none"
          }}
        />
      ) : publisher ? (
        <>
          <span className="sr-only">{candidate.value}</span>
          <PublisherValue value={candidate.value} showRaw={showRaw} />
        </>
      ) : (
        <span className={`block min-w-0 ${isLongtext ? "line-clamp-2 whitespace-normal" : "truncate"}`}>{candidate.value}</span>
      )}
      {inline && isSelected && check}
      {isSelected && <SourceAccent source={candidate.source} />}
    </button>
  )
}

/** The value that will be saved, stated plainly, with its source as a quiet marker. */
function ChosenValue({
  fieldKey,
  fieldConfig,
  candidates,
  selectedSource,
  userValue,
  isUnresolved,
  matching = false,
}: {
  matching?: boolean
  fieldKey: string
  fieldConfig: FieldConfig
  candidates: readonly ScalarCandidate[]
  selectedSource: SourceKey | null
  userValue?: string
  isUnresolved: boolean
}): ReactElement {
  if (isUnresolved) {
    return <span className={`${type.body} ${text.muted}`}>Choose a value</span>
  }

  const chosen = candidates.find((c) => c.source === selectedSource)
  const value = userValue ?? chosen?.value
  if (value === undefined) return <span className={`${type.body} ${text.muted}`}>No value</span>

  const allAgree = candidates.length > 1 && candidates.every((c) => c.value === candidates[0].value)
  const marker: React.ReactNode =
    userValue !== undefined ? (
      "edited"
    ) : allAgree ? (
      <>
        {candidates.map((c) => (
          <SourceMark key={c.source} source={c.source} />
        ))}
        agree
      </>
    ) : chosen ? (
      <>
        from <SourceMark source={chosen.source} />
      </>
    ) : null

  if (fieldConfig.renderAs === "image") {
    return (
      <div className="flex items-end gap-3">
        <img
          src={value}
          alt="chosen cover"
          className={`h-40 w-auto object-contain rounded ${surface.subtleStrong}`}
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = "none"
          }}
        />
        {marker && <SourceMarker testId="reconciler-chosen-source">{marker}</SourceMarker>}
      </div>
    )
  }

  if (isPublisherValue(fieldKey, value)) {
    return (
      <div className="flex min-w-0 items-center gap-2">
        <span className="sr-only">{value}</span>
        <PublisherValue value={value} showRaw={publisherCollisions([value, ...candidates.map((c) => c.value)]).has(value)} />
        {marker && <SourceMarker testId="reconciler-chosen-source">{marker}</SourceMarker>}
      </div>
    )
  }

  const isLongtext = fieldConfig.renderAs === "longtext"
  return (
    <div className={isLongtext ? "flex flex-col gap-1" : "flex min-w-0 items-center gap-2"}>
      <span
        className={`${matching ? `${type.body} font-normal ${text.secondary}` : reconcilerType.value} ${
          isLongtext ? "line-clamp-4 whitespace-normal leading-relaxed" : "truncate"
        }`}
      >
        {value}
      </span>
      {marker && <SourceMarker testId="reconciler-chosen-source">{marker}</SourceMarker>}
    </div>
  )
}

interface ScalarFieldRowProps {
  fieldKey: string
  fieldConfig: FieldConfig
  candidates: readonly ScalarCandidate[]
  selectedSource: SourceKey | null
  /** User-typed override (takes precedence over a source value) */
  userValue?: string
  /** Active sources in the reconciler: one column each, so values line up between rows */
  activeSources: SourceKey[]
  isUnresolved: boolean
  /** Every source agrees: the row is drawn quieter, never hidden */
  matching?: boolean
  onSelect: (fieldKey: string, source: SourceKey) => void
  /** Row layout; defaults to merged */
  view?: ReconcilerView
}

/** Placeholder for a source that has no value for this field (side-by-side view). */
function EmptyCell({ source }: { source: SourceKey }): ReactElement {
  return (
    <span className={`block px-2 py-1.5 ${type.body} ${text.muted}`}>
      <span aria-hidden="true">—</span>
      <span className="sr-only">No value from {SOURCE_LABELS[source]}</span>
    </span>
  )
}

/**
 * Scalar row.
 * - side-by-side: label, then one selectable cell per active source (an empty cell where a source has no value);
 *   the row's grid (ReconcilerBody) has one column per source so cells line up under the column headers.
 * - merged: label -> chosen value -> alternates. A field with a single source has no alternates to show.
 */
export function ScalarFieldRow({
  fieldKey,
  fieldConfig,
  candidates,
  selectedSource,
  userValue,
  activeSources,
  isUnresolved,
  matching = false,
  onSelect,
  view = "merged",
}: ScalarFieldRowProps): ReactElement {
  // Publisher (and publisher-valued imprint) cells show the logo; two spellings of one publisher also show their text.
  const collisions = publisherCollisions(candidates.map((c) => c.value))
  const pub = (c: ScalarCandidate) => ({ publisher: isPublisherValue(fieldKey, c.value), showRaw: collisions.has(c.value) })
  if (view === "side-by-side") {
    return (
      <>
        <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} hint={isUnresolved ? "Pick one" : undefined}>
          {isUnresolved && <ConflictWarning />}
        </RowLabel>
        {activeSources.map((src) => {
          const candidate = candidates.find((c) => c.source === src)
          return (
            <div key={src} data-source={src} className="min-w-0">
              {candidate ? (
                <ValueOption
                  candidate={candidate}
                  isSelected={selectedSource === src}
                  fieldConfig={fieldConfig}
                  showSource={false}
                  quiet={matching}
                  {...pub(candidate)}
                  onClick={() => onSelect(fieldKey, src)}
                />
              ) : (
                <EmptyCell source={src} />
              )}
            </div>
          )
        })}
      </>
    )
  }

  return (
    <>
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig}>
        {isUnresolved && <ConflictWarning />}
      </RowLabel>

      <div className="flex min-w-0 flex-col gap-2" style={SPAN_VALUES}>
        <ChosenValue
          fieldKey={fieldKey}
          fieldConfig={fieldConfig}
          candidates={candidates}
          selectedSource={selectedSource}
          userValue={userValue}
          isUnresolved={isUnresolved}
          matching={matching}
        />
        {candidates.length > 1 && (
          <div
            className="grid gap-2"
            style={{ gridTemplateColumns: `repeat(${Math.max(activeSources.length, 1)}, minmax(0, 1fr))` }}
          >
            {activeSources.map((src) => {
              const candidate = candidates.find((c) => c.source === src)
              if (!candidate) return <div key={src} aria-hidden="true" />
              return (
                <ValueOption
                  key={src}
                  candidate={candidate}
                  isSelected={selectedSource === src}
                  fieldConfig={fieldConfig}
                  {...pub(candidate)}
                  onClick={() => onSelect(fieldKey, src)}
                />
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}

/**
 * Header row of the side-by-side view: an empty label cell, then each source's name above its column. Uses the same
 * grid template as the rows (`sideBySideColumns`), so names sit exactly above their values.
 */
export function SourceColumnHeaders({ activeSources }: { activeSources: SourceKey[] }): ReactElement {
  return (
    <div
      data-testid="reconciler-source-columns"
      className={`grid items-end gap-x-3 border-l-transparent ${ROW_INSET}`}
      style={{ gridTemplateColumns: sideBySideColumns(activeSources.length) }}
    >
      <span aria-hidden="true" />
      {activeSources.map((src) => (
        <span key={src} className={`flex min-w-0 flex-col gap-1.5 pb-2 ${type.label} ${type.weightLabel} ${text.secondary}`}>
          <SourceMark source={src} name="full" />
          {/* the source's identity colour, once per column (see SOURCE_MARK) */}
          <span aria-hidden="true" data-accent={src} className={cx("block h-0.5 w-full rounded-full", SOURCE_MARK[src])} />
        </span>
      ))}
    </div>
  )
}

/** Grid template of a side-by-side row: label column, then one equal column per source. */
export const sideBySideColumns = (sourceCount: number): string =>
  `14rem repeat(${Math.max(sourceCount, 1)}, minmax(0, 1fr))`

/** Value content of a list / merged row spans every column after the label (2 columns merged, 1+N side-by-side). */
const SPAN_VALUES: React.CSSProperties = { gridColumn: "2 / -1" }

// ── List fields (array, credits) ───────────────────────────────────────────────

interface ArrayItem {
  itemKey: string
  displayValue: string
  source: SourceKey
  selected: boolean
}

interface CreditItem {
  itemKey: string
  name: string
  role: string
  source: SourceKey
  selected: boolean
}

/** "3 of 5 kept · from ComicVine" (source only when the whole list comes from one place). */
function ListSummary({ items }: { items: Array<{ selected: boolean; source: SourceKey }> }): ReactElement {
  const kept = items.filter((i) => i.selected).length
  const sources = Array.from(new Set(items.map((i) => i.source)))
  return (
    <div className="flex items-baseline gap-2">
      <span className={reconcilerType.value}>
        {kept} of {items.length} kept
      </span>
      <SourceMarker>
        {sources.length === 1 ? (
          <>
            from <SourceMark source={sources[0]} />
          </>
        ) : (
          <>
            from{" "}
            {sources.map((src) => (
              <SourceMark key={src} source={src} />
            ))}
          </>
        )}
      </SourceMarker>
    </div>
  )
}

function NoData(): ReactElement {
  return <span className={`${type.body} ${text.muted}`}>No data</span>
}

interface ArrayFieldRowProps {
  fieldKey: string
  fieldConfig: FieldConfig
  items: ArrayItem[]
  onToggle: (fieldKey: string, itemKey: string, selected: boolean) => void
}

/**
 * List row (genres, characters...): label -> "N of M kept" -> one checkbox chip per merged item. The source shows as a
 * small muted marker only when the list mixes sources.
 */
export function ArrayFieldRow({ fieldKey, fieldConfig, items, onToggle }: ArrayFieldRowProps): ReactElement {
  const mixed = new Set(items.map((i) => i.source)).size > 1
  return (
    <>
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} />

      <div className="flex min-w-0 flex-col gap-2" style={SPAN_VALUES}>
        {items.length === 0 ? (
          <NoData />
        ) : (
          <>
            <ListSummary items={items} />
            <div className="flex flex-wrap gap-1.5">
              {items.map((item) => (
                <div key={item.itemKey} className={getItemClasses(item.selected)}>
                  <Checkbox
                    className="-mx-2 -my-1 flex-1 gap-1.5 px-2 py-1"
                    checked={item.selected}
                    onChange={(e) => onToggle(fieldKey, item.itemKey, e.target.checked)}
                    label={
                      <span className="flex items-baseline gap-1.5">
                        <span className={item.selected ? text.secondary : text.muted}>{item.displayValue}</span>
                        {mixed && (
                          <SourceMarker>
                            <SourceMark source={item.source} />
                          </SourceMarker>
                        )}
                      </span>
                    }
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}

interface CreditsFieldRowProps {
  fieldKey: string
  fieldConfig: FieldConfig
  items: CreditItem[]
  onToggle: (fieldKey: string, itemKey: string, selected: boolean) => void
}

/**
 * Credits row: label -> "N of M kept" -> one checkbox line per credit (name, then role, then source when mixed),
 * in two aligned columns on wide screens.
 */
export function CreditsFieldRow({ fieldKey, fieldConfig, items, onToggle }: CreditsFieldRowProps): ReactElement {
  const mixed = new Set(items.map((i) => i.source)).size > 1
  return (
    <>
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} />

      <div className="flex min-w-0 flex-col gap-2" style={SPAN_VALUES}>
        {items.length === 0 ? (
          <NoData />
        ) : (
          <>
            <ListSummary items={items} />
            <div className="grid gap-1 lg:grid-cols-2">
              {items.map((item) => (
                <div key={item.itemKey} className={getItemClasses(item.selected)}>
                  <Checkbox
                    className="-mx-2 -my-1 flex-1 px-2 py-1"
                    checked={item.selected}
                    onChange={(e) => onToggle(fieldKey, item.itemKey, e.target.checked)}
                    label={
                      <span className="flex items-baseline gap-2">
                        <span className={item.selected ? text.secondary : text.muted}>{item.name}</span>
                        <span className={reconcilerType.meta}>{item.role}</span>
                        {mixed && (
                          <span className="ml-auto flex-none">
                            <SourceMarker>
                              <SourceMark source={item.source} />
                            </SourceMarker>
                          </span>
                        )}
                      </span>
                    }
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  )
}

// ── Placeholder for unsupported field types ────────────────────────────────────

/**
 * Placeholder row for field types that don't yet have editors (GTIN and other structured types).
 */
export function UnsupportedFieldRow({ fieldKey, fieldConfig }: { fieldKey: string; fieldConfig: FieldConfig }): ReactElement {
  return (
    <>
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} />
      <span className={`${type.body} ${text.muted}`} style={SPAN_VALUES}>
        Not editable here yet
      </span>
    </>
  )
}
