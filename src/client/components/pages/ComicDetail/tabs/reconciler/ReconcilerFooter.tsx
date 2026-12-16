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
}

/**
 * Pinned action bar of the ReconcilerDrawer: Save (primary, disabled until every conflict has a value), Cancel, and
 * one quiet sentence saying what stands between the user and Save. It sits outside the scrolling body and is sticky,
 * so it is always visible.
 */
export function ReconcilerFooter({ unresolvedCount, canonicalRecord, onCancel, onSave }: ReconcilerFooterProps): ReactElement {
  const allResolved = unresolvedCount === 0

  return (
    <div className={`sticky bottom-0 flex-none border-t ${border.base} ${surface.base}`}>
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-3 px-6 py-3">
        <Button variant="primary" onClick={() => onSave(canonicalRecord)} disabled={!allResolved}>
          Save Canonical Record
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
        <span aria-live="polite" className={`${type.body} ${text.muted}`}>
          {allResolved
            ? "Ready to save"
            : `Resolve ${unresolvedCount} conflict${unresolvedCount !== 1 ? "s" : ""} to save`}
        </span>
      </div>
    </div>
  )
}
