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

/** Id of the status line (Save is described by it). */
export const RECONCILER_SUMMARY_ID = "reconciler-summary"
/** Id of the visible title (the comic's name): the drawer dialog's `aria-labelledby`. */
export const RECONCILER_TITLE_ID = "reconciler-title"
/** Id of the eyebrow "Reconcile metadata": with the status line it is the dialog's `aria-describedby`. */
export const RECONCILER_EYEBROW_ID = "reconciler-eyebrow"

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
      eyebrowId={RECONCILER_EYEBROW_ID}
      titleId={RECONCILER_TITLE_ID}
      title={identity}
      onClose={onClose}
      status={summaryLine(summary)}
      statusId={RECONCILER_SUMMARY_ID}
      statusColorClassName={summary.conflicts > 0 ? conflictText : text.muted}
    />
  )
}
