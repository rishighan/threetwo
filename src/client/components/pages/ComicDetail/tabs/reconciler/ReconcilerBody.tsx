import React, { ReactElement } from "react"
import { SourceKey, ReconcilerState } from "./useReconciler"
import { FIELD_CONFIG, FIELD_GROUPS, FieldConfig, FieldGroup } from "./reconciler.fieldConfig"
import {
  ROW_INSET,
  fieldTier,
  isFieldEmpty,
  isFieldUnresolved,
  ROW_PADDING,
  EMPTY_ROW_PADDING,
  rowRuleClass,
} from "./reconciler.utils"
import {
  ScalarFieldRow,
  ArrayFieldRow,
  CreditsFieldRow,
  UnsupportedFieldRow,
  SourceColumnHeaders,
  reconcilerLabelId,
  sideBySideColumns,
} from "./ReconcilerFieldRows"
import { SectionHeading } from "../../../../ui/primitives"
import { border, surface, text, type } from "../../../../ui/foundations"

interface ReconcilerBodyProps {
  /** Current reconciler state for all fields */
  state: ReconcilerState
  /** Active sources that have contributed data (one column each) */
  activeSources: SourceKey[]
  /** Callback when a scalar value is selected */
  onSelectScalar: (fieldKey: string, source: SourceKey) => void
  /** Callback when an array/credit item is toggled */
  onToggleItem: (fieldKey: string, itemKey: string, selected: boolean) => void
  /** Bulk-select every value from one source (the "Use all" button beside each column header) */
  onSetBaseSource?: (source: SourceKey) => void
}

type FieldEntry = [string, FieldConfig]

/** Id of a group's heading (the group section is labelled by it). */
export const reconcilerGroupId = (group: FieldGroup): string =>
  `reconciler-group-${group.toLowerCase().replace(/[^a-z]+/g, "-")}`

/**
 * Field rows of one group, ordered by tier (scalar values that differ, then lists that differ, then identical), and
 * by config order within a tier. The tier is static, so a row never moves when the user picks a value.
 */
export function orderGroupFields(state: ReconcilerState, group: FieldGroup): FieldEntry[] {
  return Object.entries(FIELD_CONFIG)
    .filter(([key, cfg]) => cfg.group === group && state[key])
    .map((entry, index) => ({ entry, index, tier: fieldTier(state[entry[0]]) }))
    .sort((a, b) => a.tier - b.tier || a.index - b.index)
    .map(({ entry }) => entry)
}

/**
 * Scrollable body of the ReconcilerDrawer: one section per meaning group (Identity, Publication, Credits, Story,
 * Identifiers & links), each with a plain heading (the status line says only the conflict count), one hairline
 * between groups and no rules between rows. Every field is always shown
 * listed and expanded (nothing filters, hides or collapses a field); fields whose sources agree sort last in their group
 * and are drawn quieter (`data-matching`) but stay fully selectable. There is ONE sticky source column header for the whole list (it
 * stays under the title zone while scrolling); group headings do not stick.
 */
export function ReconcilerBody({
  state,
  activeSources,
  onSelectScalar,
  onToggleItem,
  onSetBaseSource,
}: ReconcilerBodyProps): ReactElement {
  const renderRow = ([fieldKey, fieldCfg]: FieldEntry): ReactElement | null => {
    const fieldState = state[fieldKey]
    if (!fieldState) return null
    const isUnresolved = isFieldUnresolved(fieldState)
    // Identical in every source: still shown in full and selectable, only quieter (no rule, no hint).
    const isMatching = fieldTier(fieldState) === 2
    // No source has anything: still shown, but thin (half padding) and light.
    const isEmpty = isFieldEmpty(fieldState)

    return (
      <div
        key={fieldKey}
        role="group"
        aria-labelledby={reconcilerLabelId(fieldKey)}
        data-field={fieldKey}
        data-conflict={isUnresolved || undefined}
        data-matching={isMatching || undefined}
        data-empty={isEmpty || undefined}
        className={`grid items-start gap-x-3 gap-y-2 ${isEmpty ? EMPTY_ROW_PADDING : ROW_PADDING} ${ROW_INSET} ${rowRuleClass(isUnresolved)}`}
        style={{ gridTemplateColumns: sideBySideColumns(activeSources.length, fieldState.kind !== "scalar" || fieldCfg.renderAs === "longtext") }}
      >
        {fieldState.kind === "scalar" ? (
          <ScalarFieldRow
            fieldKey={fieldKey}
            fieldConfig={fieldCfg}
            candidates={fieldState.candidates}
            selectedSource={fieldState.selectedSource}
            userValue={fieldState.userValue}
            activeSources={activeSources}
            isUnresolved={isUnresolved}
            matching={isMatching}
            onSelect={onSelectScalar}
          />
        ) : fieldState.kind === "array" ? (
          <ArrayFieldRow fieldKey={fieldKey} fieldConfig={fieldCfg} items={fieldState.items} onToggle={onToggleItem} />
        ) : fieldState.kind === "credits" ? (
          <CreditsFieldRow fieldKey={fieldKey} fieldConfig={fieldCfg} items={fieldState.items} onToggle={onToggleItem} />
        ) : (
          <UnsupportedFieldRow fieldKey={fieldKey} fieldConfig={fieldCfg} />
        )}
      </div>
    )
  }

  const sections = FIELD_GROUPS.map((group) => {
    const fields = orderGroupFields(state, group)
    // Every field of every group is listed: nothing filters, hides or collapses a row.
    return { group, fields }
  }).filter((s) => s.fields.length > 0)

  if (sections.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto">
        <p className={`mx-auto w-full max-w-6xl px-6 py-16 ${type.body} ${text.muted}`}>
          No metadata to reconcile.
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {activeSources.length > 0 && (
        <div className={`sticky top-0 z-10 ${surface.page}`}>
          <div className="mx-auto w-full max-w-6xl px-6 pt-3">
            <SourceColumnHeaders activeSources={activeSources} onSetBaseSource={onSetBaseSource} />
          </div>
        </div>
      )}

      {sections.map(({ group, fields }) => {
        const headingId = reconcilerGroupId(group)
        // One hairline between groups (none above the first); no rule under the heading or between rows.
        return (
          <section
            key={group}
            aria-labelledby={headingId}
            className={`mx-auto w-full max-w-6xl border-t first-of-type:border-t-0 ${border.base} pb-3`}
          >
            <div className={surface.page}>
              <div className="px-6 pt-6">
                <SectionHeading id={headingId} level={3} size="sm">
                  {group}
                </SectionHeading>
              </div>
            </div>

            <div className="px-6">{fields.map(renderRow)}</div>
          </section>
        )
      })}
    </div>
  )
}
