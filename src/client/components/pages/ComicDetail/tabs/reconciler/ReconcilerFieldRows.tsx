import React, { ReactElement } from "react"
import { SourceKey } from "./useReconciler"
import { Checkbox } from "../../../../ui/forms"
import { Badge } from "../../../../ui/primitives"
import { surface, text, type } from "../../../../ui/foundations"
import type { FieldConfig } from "./reconciler.fieldConfig"
import {
  getFieldCellClasses,
  getItemClasses,
  getCreditItemClasses,
  EmptyCell,
  CheckIcon,
  ConflictWarning,
  SOURCE_SHORT,
} from "./reconciler.utils"

// ── Row label ──────────────────────────────────────────────────────────────────

/** Id of a row's label; the row wrapper in ReconcilerBody points `aria-labelledby` at it. */
export const reconcilerLabelId = (fieldKey: string): string => `reconciler-${fieldKey}-label`

/**
 * Label column shared by every row: the Field label recipe (text-sm medium) with the ComicInfo key as help text
 * (text-xs muted, code font). A group of choices has no single control for `htmlFor`, so the row is a labelled group.
 */
function RowLabel({
  fieldKey,
  fieldConfig,
  children,
}: {
  fieldKey: string
  fieldConfig: FieldConfig
  children?: React.ReactNode
}): ReactElement {
  return (
    <div className="flex flex-col items-start gap-1 pt-1.5 pr-2">
      <span id={reconcilerLabelId(fieldKey)} className={`${type.body} ${type.weightLabel} ${text.secondary} leading-tight`}>
        {fieldConfig.label}
      </span>
      {fieldConfig.comicInfoKey && (
        <span className={`${type.label} ${type.code} ${text.muted} leading-none`}>{fieldConfig.comicInfoKey}</span>
      )}
      {children}
    </div>
  )
}

// ── Scalar Field Types ─────────────────────────────────────────────────────────

/**
 * Represents a candidate value from a specific source for a scalar field.
 */
interface ScalarCandidate {
  readonly source: SourceKey
  readonly value: string
}

/**
 * Props for ScalarFieldCell component.
 */
interface ScalarFieldCellProps {
  /** The candidate value to display */
  candidate: ScalarCandidate
  /** Whether this cell is selected */
  isSelected: boolean
  /** Field configuration for rendering hints */
  fieldConfig: FieldConfig
  /** Callback when clicked */
  onClick: () => void
}

/**
 * Displays a single cell for a scalar field value from one source.
 * Supports text, image, and longtext rendering modes.
 *
 * @example
 * ```tsx
 * <ScalarFieldCell
 *   candidate={{ source: "comicvine", value: "Amazing Spider-Man" }}
 *   isSelected={true}
 *   fieldConfig={FIELD_CONFIG.title}
 *   onClick={() => selectScalar("title", "comicvine")}
 * />
 * ```
 */
function ScalarFieldCell({
  candidate,
  isSelected,
  fieldConfig,
  onClick,
}: ScalarFieldCellProps): ReactElement {
  const isImage = fieldConfig.renderAs === "image"
  const isLongtext = fieldConfig.renderAs === "longtext"

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isSelected}
      className={getFieldCellClasses(isSelected, candidate.source, isImage)}
    >
      {isImage ? (
        <img
          src={candidate.value}
          alt="cover"
          className={`w-50 h-auto object-contain rounded ${surface.subtleStrong}`}
          onError={(e) => {
            ;(e.target as HTMLImageElement).style.display = "none"
          }}
        />
      ) : (
        <span
          className={`block ${text.secondary} ${
            isLongtext ? "line-clamp-3 whitespace-normal text-xs leading-relaxed" : "truncate"
          }`}
        >
          {candidate.value}
        </span>
      )}
      {isSelected && <CheckIcon />}
    </button>
  )
}

/**
 * Props for ScalarFieldRow component.
 */
interface ScalarFieldRowProps {
  /** Unique field key */
  fieldKey: string
  /** Field configuration */
  fieldConfig: FieldConfig
  /** List of candidate values from different sources */
  candidates: readonly ScalarCandidate[]
  /** Currently selected source (if any) */
  selectedSource: SourceKey | null
  /** Active sources in the reconciler */
  activeSources: SourceKey[]
  /** Whether this field has unresolved conflicts */
  isUnresolved: boolean
  /** Callback when a candidate is selected */
  onSelect: (fieldKey: string, source: SourceKey) => void
}

/**
 * Renders a row for a scalar field, displaying one cell per active source.
 * Highlights unresolved conflicts and shows the selected value.
 *
 * @example
 * ```tsx
 * <ScalarFieldRow
 *   fieldKey="title"
 *   fieldConfig={FIELD_CONFIG.title}
 *   candidates={[
 *     { source: "comicvine", value: "Spider-Man #1" },
 *     { source: "metron", value: "Amazing Spider-Man #1" }
 *   ]}
 *   selectedSource="comicvine"
 *   activeSources={["comicvine", "metron"]}
 *   isUnresolved={false}
 *   onSelect={selectScalar}
 * />
 * ```
 */
export function ScalarFieldRow({
  fieldKey,
  fieldConfig,
  candidates,
  selectedSource,
  activeSources,
  isUnresolved,
  onSelect,
}: ScalarFieldRowProps): ReactElement {
  return (
    <>
      {/* Label column */}
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig}>
        {isUnresolved && <ConflictWarning />}
      </RowLabel>

      {/* Value cells - one per active source */}
      {activeSources.map((src) => {
        const candidate = candidates.find((c) => c.source === src)
        const isSelected = selectedSource === src

        if (!candidate) {
          return <EmptyCell key={src} />
        }

        return (
          <ScalarFieldCell
            key={src}
            candidate={candidate}
            isSelected={isSelected}
            fieldConfig={fieldConfig}
            onClick={() => onSelect(fieldKey, src)}
          />
        )
      })}
    </>
  )
}

// ── Array Field Types ──────────────────────────────────────────────────────────

/**
 * Represents an array item (e.g., genre, tag) from a source.
 */
interface ArrayItem {
  itemKey: string
  displayValue: string
  source: SourceKey
  selected: boolean
}

/**
 * Props for ArrayFieldRow component.
 */
interface ArrayFieldRowProps {
  /** Unique field key */
  fieldKey: string
  /** Field configuration */
  fieldConfig: FieldConfig
  /** Array items from all sources */
  items: ArrayItem[]
  /** Callback when an item is toggled */
  onToggle: (fieldKey: string, itemKey: string, selected: boolean) => void
}

/**
 * Renders a row for an array field (genres, tags, etc.).
 * Displays checkboxes for each unique value merged from all sources.
 *
 * @example
 * ```tsx
 * <ArrayFieldRow
 *   fieldKey="genres"
 *   fieldConfig={FIELD_CONFIG.genres}
 *   items={[
 *     { itemKey: "action-cv", displayValue: "Action", source: "comicvine", selected: true },
 *     { itemKey: "adventure-metron", displayValue: "Adventure", source: "metron", selected: false }
 *   ]}
 *   onToggle={toggleItem}
 * />
 * ```
 */
export function ArrayFieldRow({
  fieldKey,
  fieldConfig,
  items,
  onToggle,
}: ArrayFieldRowProps): ReactElement {
  return (
    <>
      {/* Label column */}
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} />

      {/* Items spanning all source columns */}
      <div className="flex flex-wrap gap-1.5" style={{ gridColumn: "2 / -1" }}>
        {items.length === 0 ? (
          <span className={`${text.muted} text-sm`}>No data</span>
        ) : (
          items.map((item) => (
            <div key={item.itemKey} className={getItemClasses(item.selected)}>
              <Checkbox
                className="-mx-2 -my-1 flex-1 gap-1.5 px-2 py-1"
                checked={item.selected}
                onChange={(e) => onToggle(fieldKey, item.itemKey, e.target.checked)}
                label={
                  <span className="flex items-center gap-1.5">
                    <span className={text.secondary}>{item.displayValue}</span>
                    <Badge size="sm">{SOURCE_SHORT[item.source]}</Badge>
                  </span>
                }
              />
            </div>
          ))
        )}
      </div>
    </>
  )
}

// ── Credits Field Types ────────────────────────────────────────────────────────

/**
 * Represents a credit (creator) entry from a source.
 */
interface CreditItem {
  itemKey: string
  name: string
  role: string
  source: SourceKey
  selected: boolean
}

/**
 * Props for CreditsFieldRow component.
 */
interface CreditsFieldRowProps {
  /** Unique field key */
  fieldKey: string
  /** Field configuration */
  fieldConfig: FieldConfig
  /** Credit items from all sources */
  items: CreditItem[]
  /** Callback when a credit is toggled */
  onToggle: (fieldKey: string, itemKey: string, selected: boolean) => void
}

/**
 * Renders a row for credits field (writers, artists, etc.).
 * Displays checkboxes with name and role for each credit.
 *
 * @example
 * ```tsx
 * <CreditsFieldRow
 *   fieldKey="credits"
 *   fieldConfig={FIELD_CONFIG.credits}
 *   items={[
 *     { itemKey: "stan-lee", name: "Stan Lee", role: "Writer", source: "comicvine", selected: true }
 *   ]}
 *   onToggle={toggleItem}
 * />
 * ```
 */
export function CreditsFieldRow({
  fieldKey,
  fieldConfig,
  items,
  onToggle,
}: CreditsFieldRowProps): ReactElement {
  return (
    <>
      {/* Label column */}
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} />

      {/* Credit items spanning all source columns */}
      <div className="flex flex-col gap-1" style={{ gridColumn: "2 / -1" }}>
        {items.length === 0 ? (
          <span className={`${text.muted} text-sm`}>No data</span>
        ) : (
          items.map((item) => (
            <div key={item.itemKey} className={getCreditItemClasses(item.selected)}>
              <Checkbox
                className="-mx-2 -my-1.5 flex-1 px-2 py-1.5"
                checked={item.selected}
                onChange={(e) => onToggle(fieldKey, item.itemKey, e.target.checked)}
                label={
                  <span className="flex items-center gap-2">
                    <span className={`font-medium ${text.secondary}`}>{item.name}</span>
                    <span className={text.muted}>·</span>
                    <span className={`${text.muted} text-xs`}>{item.role}</span>
                    <Badge size="sm" className="ml-auto flex-none">
                      {SOURCE_SHORT[item.source]}
                    </Badge>
                  </span>
                }
              />
            </div>
          ))
        )}
      </div>
    </>
  )
}

// ── Placeholder for unsupported field types ────────────────────────────────────

/**
 * Props for UnsupportedFieldRow component.
 */
interface UnsupportedFieldRowProps {
  /** Unique field key */
  fieldKey: string
  /** Field configuration */
  fieldConfig: FieldConfig
}

/**
 * Placeholder row for field types that don't yet have editors.
 * Currently used for GTIN and other complex structured types.
 */
export function UnsupportedFieldRow({ fieldKey, fieldConfig }: UnsupportedFieldRowProps): ReactElement {
  return (
    <>
      {/* Label column */}
      <RowLabel fieldKey={fieldKey} fieldConfig={fieldConfig} />

      {/* Placeholder message */}
      <div className="pt-1.5" style={{ gridColumn: "2 / -1" }}>
        <span className={`${text.muted} text-sm italic`}>
          Structured field — editor coming soon
        </span>
      </div>
    </>
  )
}

