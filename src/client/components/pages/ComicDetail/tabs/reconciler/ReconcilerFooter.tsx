import React, { ReactElement } from "react"
import { CanonicalRecord } from "./useReconciler"
import { Button, OverlayFooter } from "../../../../ui/primitives"
import { RECONCILER_SUMMARY_ID } from "./ReconcilerHeader"

interface ReconcilerFooterProps {
  /** Number of unresolved conflicts remaining */
  unresolvedCount: number
  /** The canonical record to save (if all resolved) */
  canonicalRecord: CanonicalRecord
  onCancel: () => void
  onSave: (record: CanonicalRecord) => void
  /** Undo every pick made in this session (the hook's `reset`) */
  onReset: () => void
}

/**
 * Pinned action bar of the ReconcilerDrawer (the approved OverlayFooter). Left: "Reset to saved" (tertiary, ghost). Right: Save (primary, with the Solar diskette glyph, disabled until every
 * conflict has a value; described by the header's status line, the only status text) and Cancel, in the Save-then-Cancel order. It sits outside the scrolling body and is sticky, so it is always visible.
 */
export function ReconcilerFooter({ unresolvedCount, canonicalRecord, onCancel, onSave, onReset }: ReconcilerFooterProps): ReactElement {
  const allResolved = unresolvedCount === 0

  return (
    <OverlayFooter
      maxWidthClassName="max-w-6xl"
      start={
        <Button variant="ghost" onClick={onReset}>
          Reset to saved
        </Button>
      }
    >
      <Button variant="primary" icon="icon-[solar--diskette-bold-duotone]" aria-describedby={RECONCILER_SUMMARY_ID} onClick={() => onSave(canonicalRecord)} disabled={!allResolved}>
        Save Canonical Record
      </Button>
      <Button onClick={onCancel}>Cancel</Button>
    </OverlayFooter>
  )
}
