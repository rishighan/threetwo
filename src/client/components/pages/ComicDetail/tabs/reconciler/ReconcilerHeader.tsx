import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { Button, IconButton, SectionHeading, eyebrowClass } from "../../../../ui/primitives"
import { ChoiceChip } from "../../../../ui/forms"
import { border, text, type } from "../../../../ui/foundations"
import { FilterMode, ReconcilerSummary, ReconcilerView, SourceName, SourceSwatch, summaryLine } from "./reconciler.utils"

interface ReconcilerHeaderProps {
  /** The comic as it will be saved ("Series #Issue") */
  identity: string
  /** Counts for the status line */
  summary: ReconcilerSummary
  /** Current filter mode */
  filter: FilterMode
  onFilterChange: (mode: FilterMode) => void
  /** Current row layout (default side-by-side when omitted) */
  view?: ReconcilerView
  onViewChange?: (view: ReconcilerView) => void
  onReset: () => void
  onClose: () => void
  /** Sources that contributed data (one "Use all" action each) */
  activeSources: SourceKey[]
  /** Bulk-select every value from one source */
  onSetBaseSource: (source: SourceKey) => void
}

/** Id of the status line (the drawer's description). */
export const RECONCILER_SUMMARY_ID = "reconciler-summary"

const VIEW_LABELS: Record<ReconcilerView, string> = {
  "side-by-side": "Side by side",
  merged: "Merged",
}

const FILTER_LABELS: Record<FilterMode, string> = {
  all: "All",
  conflicts: "Conflicts",
  changed: "Changed",
}

/**
 * Title zone of the ReconcilerDrawer, in reading order:
 *   eyebrow "Reconcile metadata" (+ Reset, Close)
 *   the comic's name (h2)
 *   one status line: "N fields differ · M conflicts · K selected"
 *   one quiet control row: view (Side by side / Merged), filter (All / Conflicts / Changed) and
 *   "Use all from <source>".
 */
export function ReconcilerHeader({
  identity,
  summary,
  filter,
  onFilterChange,
  view = "side-by-side",
  onViewChange,
  onReset,
  onClose,
  activeSources,
  onSetBaseSource,
}: ReconcilerHeaderProps): ReactElement {
  const filterModes: FilterMode[] = ["all", "conflicts", "changed"]

  return (
    <div className={`flex-none border-b ${border.base}`}>
      <div className="mx-auto w-full max-w-6xl px-6 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <span className={eyebrowClass}>Reconcile metadata</span>
          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={onReset} title="Reset all selections">
              Reset
            </Button>
            <IconButton icon="icon-[solar--close-square-bold-duotone]" label="Close" onClick={onClose} />
          </div>
        </div>

        <SectionHeading>{identity}</SectionHeading>
        <p id={RECONCILER_SUMMARY_ID} aria-live="polite" className={`-mt-2 ${type.body} ${text.muted}`}>
          {summaryLine(summary)}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          {onViewChange && (
            <fieldset className="flex min-w-0 items-center gap-2 border-0 p-0">
              <legend className="sr-only">View</legend>
              <span aria-hidden="true" className={`${type.label} ${text.muted}`}>
                View
              </span>
              {(Object.keys(VIEW_LABELS) as ReconcilerView[]).map((mode) => (
                <ChoiceChip
                  key={mode}
                  name="reconciler-view"
                  value={mode}
                  checked={view === mode}
                  onChange={() => onViewChange(mode)}
                  label={VIEW_LABELS[mode]}
                />
              ))}
            </fieldset>
          )}

          <fieldset className="flex min-w-0 items-center gap-2 border-0 p-0">
            <legend className="sr-only">Show fields</legend>
            {filterModes.map((mode) => (
              <ChoiceChip
                key={mode}
                name="reconciler-filter"
                value={mode}
                checked={filter === mode}
                onChange={() => onFilterChange(mode)}
                label={
                  mode === "conflicts" && summary.conflicts > 0
                    ? `${FILTER_LABELS[mode]} ${summary.conflicts}`
                    : FILTER_LABELS[mode]
                }
              />
            ))}
          </fieldset>

          {activeSources.length > 1 && (
            <div role="group" aria-label="Use all values from one source" className="flex flex-wrap items-center gap-1">
              <span aria-hidden="true" className={`${type.label} ${text.muted}`}>
                Use all from
              </span>
              {activeSources.map((src) => (
                <Button
                  key={src}
                  variant="ghost"
                  size="sm"
                  aria-label={`Use all from ${SOURCE_LABELS[src]}`}
                  onClick={() => onSetBaseSource(src)}
                >
                  <SourceSwatch source={src} />
                  {SOURCE_LABELS[src]}
                </Button>
              ))}
            </div>
          )}

          {activeSources.length > 0 && (
            <ul aria-label="Sources" data-testid="reconciler-source-legend" className={`flex flex-wrap items-center gap-x-3 gap-y-1 ${type.label} ${text.muted}`}>
              {activeSources.map((src) => (
                <li key={src}>
                  <SourceName source={src} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
