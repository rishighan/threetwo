import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { IconButton, SectionHeading, eyebrowClass } from "../../../../ui/primitives"
import { ChoiceChip } from "../../../../ui/forms"
import { border, text, type } from "../../../../ui/foundations"
import { ReconcilerSummary, ReconcilerView, reconcilerType, summaryLine } from "./reconciler.utils"
import { SourceChip } from "./SourceChip"

interface ReconcilerHeaderProps {
  /** The comic as it will be saved ("Series #Issue") */
  identity: string
  /** Counts for the status line */
  summary: ReconcilerSummary
  /** Current row layout (default side-by-side when omitted) */
  view?: ReconcilerView
  onViewChange?: (view: ReconcilerView) => void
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

/**
 * Title zone of the ReconcilerDrawer, in reading order:
 *   eyebrow "Reconcile metadata"
 *   the comic's name (h2), with Close (IconButton) at the far right of the same row
 *   one status line: "N fields differ · M conflicts"
 *   one quiet control row: the view switch (Side by side | Merged; its "View" legend is sr-only), then
 *   "Use all from [logo][logo]...": logo-only buttons (local metadata: glyph + short name), each named
 *   "Use all from <source>". There is no filter: every field is always listed.
 * Reset is not here: it is "Reset to saved" on the left of the pinned footer.
 */
export function ReconcilerHeader({
  identity,
  summary,
  view = "side-by-side",
  onViewChange,
  onClose,
  activeSources,
  onSetBaseSource,
}: ReconcilerHeaderProps): ReactElement {
  return (
    <div className={`flex-none border-b ${border.base}`}>
      <div className="mx-auto w-full max-w-6xl px-6 pt-4 pb-3">
        <p className={eyebrowClass}>Reconcile metadata</p>
        {/* The title row: the comic's name, and Close at its far right (the standard drawer pattern). */}
        <SectionHeading actions={<IconButton icon="icon-[solar--close-square-bold-duotone]" label="Close" onClick={onClose} />}>
          {identity}
        </SectionHeading>
        <p id={RECONCILER_SUMMARY_ID} aria-live="polite" className={`-mt-2 ${type.body} ${text.muted}`}>
          {summaryLine(summary)}
        </p>

        {/* One quiet line: the view switch, then "Use all from" right-aligned (wraps to a second line only when narrow). */}
        <div data-testid="reconciler-controls" className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          {onViewChange && (
            <fieldset className="flex min-w-0 items-center gap-1.5 border-0 p-0">
              <legend className="sr-only">View</legend>
              {(Object.keys(VIEW_LABELS) as ReconcilerView[]).map((mode) => (
                <ChoiceChip
                  key={mode}
                  size="sm"
                  name="reconciler-view"
                  value={mode}
                  checked={view === mode}
                  onChange={() => onViewChange(mode)}
                  label={VIEW_LABELS[mode]}
                />
              ))}
            </fieldset>
          )}

          {activeSources.length > 1 && (
            <div role="group" aria-label="Use all values from one source" className="ml-auto flex flex-wrap items-center gap-1">
              <span aria-hidden="true" className={reconcilerType.meta}>
                Use all from
              </span>
              {activeSources.map((src) => (
                <button
                  key={src}
                  type="button"
                  aria-label={`Use all from ${SOURCE_LABELS[src]}`}
                  onClick={() => onSetBaseSource(src)}
                  className="inline-flex max-w-full rounded-md transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:focus-visible:ring-slate-300 dark:focus-visible:ring-offset-slate-900"
                >
                  <SourceChip source={src} size="md" />
                </button>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
