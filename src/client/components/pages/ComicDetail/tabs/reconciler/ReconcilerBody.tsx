import React, { ReactElement, useState } from "react"
import { SourceKey, ReconcilerState } from "./useReconciler"
import { FIELD_CONFIG, FIELD_GROUPS, FieldConfig, FieldGroup } from "./reconciler.fieldConfig"
import {
  FilterMode,
  ReconcilerView,
  ROW_INSET,
  fieldDiffers,
  fieldTier,
  isFieldUnresolved,
  reconcilerType,
  rowRuleClass,
  shouldShowField,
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
import { Button, SectionHeading } from "../../../../ui/primitives"
import { border, surface, text, type } from "../../../../ui/foundations"

interface ReconcilerBodyProps {
  /** Current reconciler state for all fields */
  state: ReconcilerState
  /** Active filter mode */
  filter: FilterMode
  /** Row layout: one column per source, or chosen value + alternates (default merged) */
  view?: ReconcilerView
  /** Active sources that have contributed data (one alternate column each) */
  activeSources: SourceKey[]
  /** Callback when a scalar value is selected */
  onSelectScalar: (fieldKey: string, source: SourceKey) => void
  /** Callback when an array/credit item is toggled */
  onToggleItem: (fieldKey: string, itemKey: string, selected: boolean) => void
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
 * Identifiers & links), each with a heading that says how many of its fields differ. Fields whose sources agree are
 * collapsed behind one quiet toggle per group under the "All" filter; a group where every field agrees is a single quiet
 * line (heading, count, disclosure). The side-by-side view has ONE sticky source column header for the whole list (it
 * stays under the control row while scrolling); the merged view keeps each group's heading sticky instead.
 */
export function ReconcilerBody({
  state,
  filter,
  view = "merged",
  activeSources,
  onSelectScalar,
  onToggleItem,
}: ReconcilerBodyProps): ReactElement {
  const sideBySide = view === "side-by-side"
  const [expanded, setExpanded] = useState<Partial<Record<FieldGroup, boolean>>>({})

  const renderRow = ([fieldKey, fieldCfg]: FieldEntry): ReactElement | null => {
    const fieldState = state[fieldKey]
    if (!fieldState) return null
    const isUnresolved = isFieldUnresolved(fieldState)

    return (
      <div
        key={fieldKey}
        role="group"
        aria-labelledby={reconcilerLabelId(fieldKey)}
        data-field={fieldKey}
        data-conflict={isUnresolved || undefined}
        className={`grid items-start gap-y-2 py-4 border-b last:border-b-0 ${border.base} ${ROW_INSET} ${rowRuleClass(isUnresolved)} ${
          sideBySide ? "gap-x-3" : "grid-cols-[12rem_minmax(0,1fr)] gap-x-6 sm:grid-cols-[14rem_minmax(0,1fr)]"
        }`}
        style={sideBySide ? { gridTemplateColumns: sideBySideColumns(activeSources.length) } : undefined}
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
            onSelect={onSelectScalar}
            view={view}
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
    const differCount = fields.filter(([key]) => fieldDiffers(state[key])).length
    const visible = fields.filter(([key]) => shouldShowField(state[key], filter))
    const primary = filter === "all" ? visible.filter(([key]) => fieldTier(state[key]) < 2) : visible
    const matching = filter === "all" ? visible.filter(([key]) => fieldTier(state[key]) === 2) : []
    return { group, fields, differCount, primary, matching }
  }).filter((s) => s.primary.length + s.matching.length > 0)

  if (sections.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto">
        <p className={`mx-auto w-full max-w-6xl px-6 py-16 ${type.body} ${text.muted}`}>
          {filter === "conflicts"
            ? "No conflicts left: every field has a value."
            : filter === "changed"
              ? "All sources agree on every field."
              : "No metadata to reconcile."}
        </p>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {sideBySide && activeSources.length > 0 && (
        <div className={`sticky top-0 z-10 border-b ${border.base} ${surface.page}`}>
          <div className="mx-auto w-full max-w-6xl px-6 pt-3">
            <SourceColumnHeaders activeSources={activeSources} />
          </div>
        </div>
      )}

      {sections.map(({ group, fields, differCount, primary, matching }) => {
        const headingId = reconcilerGroupId(group)
        const listId = `${headingId}-matching`
        const isOpen = !!expanded[group]
        // A group where every source agrees is one quiet line: heading, count and the disclosure, nothing else.
        const collapsedLine = primary.length === 0

        const heading = (actions?: ReactElement) => (
          <SectionHeading id={headingId} level={3} actions={actions}>
            {group}{" "}
            <span className={`ml-1 ${reconcilerType.meta} font-normal`}>
              {differCount} of {fields.length} differ
            </span>
          </SectionHeading>
        )

        const toggle =
          matching.length > 0 ? (
            <Button
              variant="ghost"
              size="sm"
              aria-expanded={isOpen}
              aria-controls={listId}
              icon={isOpen ? "icon-[solar--alt-arrow-up-linear]" : "icon-[solar--alt-arrow-down-linear]"}
              onClick={() => setExpanded((prev) => ({ ...prev, [group]: !prev[group] }))}
            >
              {isOpen
                ? `Hide ${matching.length} matching field${matching.length === 1 ? "" : "s"}`
                : `Show ${matching.length} matching field${matching.length === 1 ? "" : "s"}`}
            </Button>
          ) : null

        const matchingList =
          matching.length > 0 ? (
            <div id={listId} hidden={!isOpen}>
              {isOpen && matching.map(renderRow)}
            </div>
          ) : null

        if (collapsedLine) {
          return (
            <section key={group} aria-labelledby={headingId} data-collapsed-group="true" className="pt-3">
              <div className="mx-auto w-full max-w-6xl px-6">
                {heading(toggle ?? undefined)}
                {matchingList}
              </div>
            </section>
          )
        }

        return (
          <section key={group} aria-labelledby={headingId} className="pb-2">
            <div className={`border-b ${border.base} ${surface.page} ${sideBySide ? "" : "sticky top-0 z-10"}`}>
              <div className="mx-auto w-full max-w-6xl px-6 pt-5">{heading()}</div>
            </div>

            <div className="mx-auto w-full max-w-6xl px-6">
              {primary.map(renderRow)}

              {toggle && (
                <div className="py-3">
                  {toggle}
                  {matchingList}
                </div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
