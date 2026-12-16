import React, { ReactElement } from "react"
import { OverlayHeader } from "../../../../ui/primitives"
import { conflictText, text } from "../../../../ui/foundations"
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
 * Title zone of the ReconcilerDrawer (the approved OverlayHeader), in reading order:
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
    <OverlayHeader
      maxWidthClassName="max-w-6xl"
      eyebrow="Reconcile metadata"
      title={identity}
      onClose={onClose}
      status={summaryLine(summary)}
      statusId={RECONCILER_SUMMARY_ID}
      statusColorClassName={summary.conflicts > 0 ? conflictText : text.muted}
    />
  )
}
