import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { IconButton, SectionHeading, eyebrowClass } from "../../../../ui/primitives"
import { border, text, type } from "../../../../ui/foundations"
import { ReconcilerSummary, reconcilerType, summaryLine } from "./reconciler.utils"
import { SourceChip } from "./SourceChip"

interface ReconcilerHeaderProps {
  /** The comic as it will be saved ("Series #Issue") */
  identity: string
  /** Counts for the status line */
  summary: ReconcilerSummary
  onClose: () => void
  /** Sources that contributed data (one "Use all" action each) */
  activeSources: SourceKey[]
  /** Bulk-select every value from one source */
  onSetBaseSource: (source: SourceKey) => void
}

/** Id of the status line (the drawer's description). */
export const RECONCILER_SUMMARY_ID = "reconciler-summary"

/**
 * Title zone of the ReconcilerDrawer, in reading order:
 *   eyebrow "Reconcile metadata"
 *   the comic's name (h2), with Close (IconButton) at the far right of the same row
 *   one status line (live region, also what Save is described by): "M conflicts to resolve · N fields differ" or "Ready to save · N fields differ"
 *   one quiet control row: "Use all from [logo][logo]...": the details page's source badge (`SourceChip`: coloured logo + full name on its tinted chip), each named
 *   "Use all from <source>". There is no filter: every field is always listed.
 * Reset is not here: it is "Reset to saved" on the left of the pinned footer.
 */
export function ReconcilerHeader({
  identity,
  summary,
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
        <p id={RECONCILER_SUMMARY_ID} role="status" aria-live="polite" className={`-mt-2 ${type.body} ${text.muted}`}>
          {summaryLine(summary)}
        </p>

        {/* One quiet line: "Use all from" right-aligned (wraps to a second line only when narrow). */}
        <div data-testid="reconciler-controls" className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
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
                  className={`inline-flex max-w-full rounded-md transition-opacity hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:focus-visible:ring-slate-300 dark:focus-visible:ring-offset-slate-900 ${reconcilerType.sourceWord}`}
                >
                  <SourceChip source={src} />
                </button>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
