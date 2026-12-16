import React, { ReactElement } from "react"
import { CanonicalRecord } from "./useReconciler"
import { Button } from "../../../../ui/primitives"
import { border, surface, text, type } from "../../../../ui/foundations"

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
 * Pinned action bar of the ReconcilerDrawer. Left: "Reset to saved" (tertiary, ghost). Right: one quiet sentence saying
 * what stands between the user and Save, then Save (primary, disabled until every conflict has a value) and Cancel, in
 * the project's Save-then-Cancel order. It sits outside the scrolling body and is sticky, so it is always visible.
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
          <span aria-live="polite" className={`${type.body} ${text.muted}`}>
            {allResolved
              ? "Ready to save"
              : `Resolve ${unresolvedCount} conflict${unresolvedCount !== 1 ? "s" : ""} to save`}
          </span>
          <Button variant="primary" onClick={() => onSave(canonicalRecord)} disabled={!allResolved}>
            Save Canonical Record
          </Button>
          <Button onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </div>
  )
}
