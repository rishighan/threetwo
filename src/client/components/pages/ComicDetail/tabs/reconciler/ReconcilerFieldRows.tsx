import React, { ReactElement, useState } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { Checkbox } from "../../../../ui/forms"
import { Button, Icon, cx } from "../../../../ui/primitives"
import { surface, text, type } from "../../../../ui/foundations"
import type { FieldConfig } from "./reconciler.fieldConfig"
import {
  getOptionClasses,
  getItemClasses,
  describeVolumeValue,
  ConflictWarning,
  SOURCE_MARK,
  SourceAccent,
  ROW_INSET,
  reconcilerType,
} from "./reconciler.utils"
import { SourceMark } from "./SourceMark"

/*
 * Scalar rows are side by side: label | one cell per source, aligned under the source column headers
 * (SourceColumnHeaders).
 * The only loud element is the conflict marker (Badge on the label's single line + quiet amber left rule on the row);
 * an unresolved row adds a quiet "Pick one" hint under the label. A picked value has OPTION_SELECTED + a check.
 * Type roles: see `reconcilerType` (label text-sm medium, value text-sm regular strongest colour, meta text-xs muted).
 */

// ── Row label ──────────────────────────────────────────────────────────────────

/** Id of a row's label; the row wrapper in ReconcilerBody points `aria-labelledby` at it. */
export const reconcilerLabelId = (fieldKey: string): string => `reconciler-${fieldKey}-label`

/**
 * Label column. Line 1 is always ONE line: the field name (truncates if it must, full name in its `title`) and the
 * conflict badge (`shrink-0`, never wraps under the name). Line 2 is an optional quiet hint ("Pick one" on an
 * unresolved row). The ComicInfo key is never shown.
 */
function RowLabel({
  fieldKey,
  fieldConfig,
  hint,
  note,
  quiet = false,
  children,
}: {
  fieldKey: string
  fieldConfig: FieldConfig
  /** Quiet second line, e.g. "Pick one" when a conflict has no value yet */
  hint?: string
  /** Quiet plain-words explanation of a conflict (text-xs muted), under the label */
  note?: string
  /** Empty row (no data in any source): lighter label colour */
  quiet?: boolean
  children?: React.ReactNode
}): ReactElement {
  return (
    <div className="flex min-w-0 flex-col items-start gap-1 pr-2">
      <div data-testid="reconciler-label-line" className="flex w-full min-w-0 flex-nowrap items-center gap-x-2">
        <span id={reconcilerLabelId(fieldKey)} title={fieldConfig.label} className={`${quiet ? reconcilerType.emptyLabel : reconcilerType.label} min-w-0 truncate`}>
          {fieldConfig.label}
        </span>
        {children}
      </div>
      {note && (
        <span data-testid="reconciler-conflict-note" className={reconcilerType.meta}>
          {note}
        </span>
      )}
      {hint && (
        <span data-testid="reconciler-pick-hint" className={reconcilerType.meta}>
          {hint}
        </span>
      )}
    </div>
  )
}

/** Small muted source marker ("from [logo]"): meta text around the source's `SourceMark`. */
function SourceMarker({ children }: { children: React.ReactNode }): ReactElement {
  return (
    <span className={`inline-flex flex-wrap items-center gap-x-1.5 ${reconcilerType.meta}`}>
      {children}
    </span>
  )
}

// ── Scalar fields ──────────────────────────────────────────────────────────────

interface ScalarCandidate {
  readonly source: SourceKey
  readonly value: string
}

/** One value from one source: a pressable option (aria-pressed marks the chosen one). */
function ValueOption({
  candidate,
  isSelected,
  fieldConfig,
  onClick,
  bare = false,
  kind = null,
}: {
  candidate: ScalarCandidate
  isSelected: boolean
  fieldConfig: FieldConfig
  onClick: () => void
  /** Every source agrees: the row is quieter (muted text, unselected options drop their box) */
  bare?: boolean
  /** Small muted line under the value saying what it is ("volume id" / "year"); Volume field only */
  kind?: string | null
}): ReactElement {
  const isImage = fieldConfig.renderAs === "image"
  // Natural pixel size of the loaded cover (already fetched for display: no extra request), so covers can be compared by quality.
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null)
  // The column header names the source, so the check sits at the end of the value's own line.
  const check = <Icon icon="icon-[solar--check-circle-bold-duotone]" size="sm" className={`mt-0.5 shrink-0 ${text.secondary}`} />

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      data-selected={isSelected || undefined}
      className={getOptionClasses(isSelected, isImage, bare)}
    >
      <span className="sr-only">{SOURCE_LABELS[candidate.source]}: </span>
      {isImage ? (
        <span className="flex min-w-0 flex-col items-start gap-1">
          <img
            src={candidate.value}
            alt={`${fieldConfig.label} from ${SOURCE_LABELS[candidate.source]}`}
            className={`h-42 w-auto max-w-full object-contain rounded ${surface.subtleStrong}`}
            onLoad={(e) => {
              const { naturalWidth: w, naturalHeight: h } = e.currentTarget
              if (w > 0 && h > 0) setDims({ w, h })
            }}
            onError={(e) => {
              ;(e.target as HTMLImageElement).style.display = "none"
            }}
          />
          {dims && (
            <span data-testid="reconciler-cover-size" className={reconcilerType.meta}>
              {dims.w}x{dims.h}
            </span>
          )}
        </span>
      ) : (
        <span className="block min-w-0 flex-1 whitespace-normal break-words">
          {candidate.value}
          {kind && (
            <span data-testid="reconciler-value-kind" className={`block ${reconcilerType.meta}`}>
              {kind}
            </span>
          )}
        </span>
      )}
      {isSelected && check}
      {isSelected && <SourceAccent source={candidate.source} />}
    </button>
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
}

/** Placeholder for a source that has no value for this field. */
function EmptyCell({ source }: { source: SourceKey }): ReactElement {
  return (
    <span className={`block px-2 py-1.5 ${type.body} ${text.muted}`}>
      <span aria-hidden="true">—</span>
      <span className="sr-only">No value from {SOURCE_LABELS[source]}</span>
    </span>
  )
}

/**
 * Scalar row: label, then one selectable cell per active source (an empty cell where a source has no value);
 * the row's grid (ReconcilerBody) has one column per source so cells line up under the column headers.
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
}: ScalarFieldRowProps): ReactElement {
  const isCover = fieldConfig.renderAs === "image"
  return (
    <>
      <RowLabel
        fieldKey={fieldKey}
        fieldConfig={fieldConfig}
        hint={isUnresolved ? (isCover ? "Pick the best cover" : "Pick one") : undefined}
        note={isUnresolved && isCover ? "Covers differ \u2014 pick the best quality" : undefined}
      >
        {isUnresolved && <ConflictWarning />}
      </RowLabel>
      {activeSources.map((src) => {
        const candidate = candidates.find((c) => c.source === src)
        return (
          <div
            key={src}
            data-source={src}
            className={cx(
              "min-w-0",
              activeSources.length === 1 &&
                fieldConfig.renderAs !== "image" &&
                fieldConfig.renderAs !== "longtext" &&
                (candidate && isShortNumber(candidate.value) ? "max-w-48" : "max-w-md"),
            )}
          >
            {candidate ? (
              <ValueOption
                candidate={candidate}
                isSelected={selectedSource === src}
                fieldConfig={fieldConfig}
                bare={matching}
                kind={fieldKey === "volume" ? describeVolumeValue(candidate.value, src) : null}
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

/**
 * Header row of the source columns (each cell's content is centred in its column; the 2px underline spans the full column): an empty label cell, then each source's mark above its column, followed by a quiet "Use all" button
 * (down-arrow glyph after the text; accessible name "Use all from <full name>") when `onSetBaseSource` is given and there is more than one source. Uses the same
 * grid template as the rows (`sideBySideColumns`), so names sit exactly above their values.
 */
export function SourceColumnHeaders({
  activeSources,
  onSetBaseSource,
}: {
  activeSources: SourceKey[]
  /** Bulk-select every value from one source; each column header gets a "Use all" button (only with more than one source). */
  onSetBaseSource?: (source: SourceKey) => void
}): ReactElement {
  return (
    <div
      data-testid="reconciler-source-columns"
      className={`grid items-end gap-x-3 border-l-transparent ${ROW_INSET}`}
      style={{ gridTemplateColumns: sideBySideColumns(activeSources.length) }}
    >
      <span aria-hidden="true" />
      {activeSources.map((src) => (
        <span key={src} className={`flex min-w-0 flex-col gap-1.5 pb-2 text-center ${reconcilerType.sourceWord}`}>
          <span className="flex min-w-0 items-center justify-center gap-2 self-center">
            <SourceMark source={src} size="md" />
            {onSetBaseSource && activeSources.length > 1 && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Use all from ${SOURCE_LABELS[src]}`}
                onClick={() => onSetBaseSource(src)}
                className="shrink-0 gap-1 px-1.5 py-0.5"
              >
                Use all
                <Icon icon="icon-[solar--arrow-down-linear]" size="sm" />
              </Button>
            )}
          </span>
          {/* the source's identity colour, once per column (see SOURCE_MARK) */}
          <span aria-hidden="true" data-accent={src} className={cx("block h-0.5 w-full rounded-full", SOURCE_MARK[src])} />
        </span>
      ))}
    </div>
  )
}

/**
 * Grid template of a row: label column, then one equal column per source. With exactly ONE source the value column
 * is bounded instead of spanning the drawer: 28rem (`max-w-md`) for short values and the column header, 42rem
 * (`max-w-2xl`) for long text and list rows (`wide`). Two or more sources keep equal 1fr columns.
 */
export const sideBySideColumns = (sourceCount: number, wide = false): string =>
  sourceCount === 1
    ? `14rem minmax(0, ${wide ? "42rem" : "28rem"})`
    : `14rem repeat(${Math.max(sourceCount, 1)}, minmax(0, 1fr))`

/** Short numeric values (Volume, Issue Number) stay compact in a lone bounded column. */
const isShortNumber = (value: string): boolean => /^[\d.,#/-]{1,10}$/.test(value.trim())

/** Value content of a list row spans every column after the label (1 + N source columns). */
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

/** "3 of 5 kept from [logo]": the source only when the whole list comes from one place (mixed items carry their own). */
function ListSummary({ items }: { items: Array<{ selected: boolean; source: SourceKey }> }): ReactElement {
  const kept = items.filter((i) => i.selected).length
  const sources = Array.from(new Set(items.map((i) => i.source)))
  return (
    <div className="flex items-center gap-2">
      <span className={reconcilerType.value}>
        {kept} of {items.length} kept
      </span>
      {sources.length === 1 && (
        <SourceMarker>
          from <SourceMark source={sources[0]} />
        </SourceMarker>
      )}
    </div>
  )
}

function NoData(): ReactElement {
  return <span data-testid="reconciler-no-data" className={reconcilerType.emptyValue}>No data</span>
}

interface ArrayFieldRowProps {
  fieldKey: string
  fieldConfig: FieldConfig
  items: ArrayItem[]
  onToggle: (fieldKey: string, itemKey: string, selected: boolean) => void
}

/**
 * List row (genres, characters...): label -> "N of M kept" -> one checkbox chip per item. The source shows as a
 * small muted marker only when the list mixes sources.
 */
export function ArrayFieldRow({ fieldKey, fieldConfig, items, onToggle }: ArrayFieldRowProps): ReactElement {
  const mixed = new Set(items.map((i) => i.source)).size > 1
  return (
    <>
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} quiet={items.length === 0} />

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
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} quiet={items.length === 0} />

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
