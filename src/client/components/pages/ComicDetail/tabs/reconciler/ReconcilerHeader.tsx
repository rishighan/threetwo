import React, { ReactElement } from "react"
import { IconButton, SectionHeading, eyebrowClass } from "../../../../ui/primitives"
import { border, conflictText, text, type } from "../../../../ui/foundations"
import { ReconcilerSummary, summaryLine } from "./reconciler.utils"

interface ReconcilerHeaderProps {
  /** The comic as it will be saved ("Series #Issue") */
  identity: string
  /** Counts for the status line */
  summary: ReconcilerSummary
  onClose: () => void
}

/** Id of the status line (the drawer's description). */
export const RECONCILER_SUMMARY_ID = "reconciler-summary"

/**
 * Title zone of the ReconcilerDrawer, in reading order:
 *   eyebrow "Reconcile metadata"
 *   the comic's name (h2), with Close (IconButton) at the far right of the same row
 *   one status line (live region, also what Save is described by): "M conflicts" ("1 conflict") or "Ready to save"
 *   (no control row: "Use all" lives beside each source column header in the body; there is no filter, every field is always listed)
 * Reset is not here: it is "Reset to saved" on the left of the pinned footer.
 */
export function ReconcilerHeader({
  identity,
  summary,
  onClose,
}: ReconcilerHeaderProps): ReactElement {
  return (
    <div className={`flex-none border-b ${border.base}`}>
      <div className="mx-auto w-full max-w-6xl px-6 pt-4 pb-3">
        <p className={eyebrowClass}>Reconcile metadata</p>
        {/* The title row: the comic's name, and Close at its far right (the standard drawer pattern). */}
        <SectionHeading actions={<IconButton icon="icon-[solar--close-square-bold-duotone]" label="Close" onClick={onClose} />}>
          {identity}
        </SectionHeading>
        <p id={RECONCILER_SUMMARY_ID} role="status" aria-live="polite" className={`-mt-2 ${type.body} ${summary.conflicts > 0 ? conflictText : text.muted}`}>
          {summaryLine(summary)}
        </p>
      </div>
    </div>
  )
}
