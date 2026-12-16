import React, { ReactElement } from "react"
import { CanonicalRecord } from "./useReconciler"
import { Button } from "../../../../ui/primitives"
import { RECONCILER_SUMMARY_ID } from "./ReconcilerHeader"
import { border, surface } from "../../../../ui/foundations"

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
 * Pinned action bar of the ReconcilerDrawer. Left: "Reset to saved" (tertiary, ghost). Right: Save (primary, disabled until every
 * conflict has a value; described by the header's status line, the only status text) and Cancel, in the Save-then-Cancel order. It sits outside the scrolling body and is sticky, so it is always visible.
 */
export function ReconcilerFooter({ unresolvedCount, canonicalRecord, onCancel, onSave, onReset }: ReconcilerFooterProps): ReactElement {
  const allResolved = unresolvedCount === 0

  return (
    <div className={`sticky bottom-0 flex-none border-t ${border.base} ${surface.base}`}>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-6 py-3">
        <Button variant="ghost" onClick={onReset}>
          Reset to saved
        </Button>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
          <Button variant="primary" aria-describedby={RECONCILER_SUMMARY_ID} onClick={() => onSave(canonicalRecord)} disabled={!allResolved}>
            Save Canonical Record
          </Button>
          <Button onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}
