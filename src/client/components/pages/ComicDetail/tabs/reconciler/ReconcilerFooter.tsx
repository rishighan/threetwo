import React, { ReactElement } from "react"
import { CanonicalRecord } from "./useReconciler"
import { Button, Pill } from "../../../../ui/primitives";
import { border, theme } from "../../../../ui/foundations";

/**
 * Props for the ReconcilerFooter component.
 */
interface ReconcilerFooterProps {
  /** Number of unresolved conflicts remaining */
  unresolvedCount: number
  /** The canonical record to save (if all resolved) */
  canonicalRecord: CanonicalRecord
  /** Callback when cancel is clicked */
  onCancel: () => void
  /** Callback when save is clicked */
  onSave: (record: CanonicalRecord) => void
}

/**
 * Footer section of the ReconcilerDrawer containing:
 * - Status indicator (all resolved / conflicts remaining)
 * - Cancel button
 * - Save button (disabled if conflicts remain)
 *
 * The save button is only enabled when all conflicts are resolved.
 *
 * @example
 * ```tsx
 * <ReconcilerFooter
 *   unresolvedCount={0}
 *   canonicalRecord={record}
 *   onCancel={() => setOpen(false)}
 *   onSave={(record) => {
 *     saveRecord(record)
 *     setOpen(false)
 *   }}
 * />
 * ```
 */
export function ReconcilerFooter({
  unresolvedCount,
  canonicalRecord,
  onCancel,
  onSave,
}: ReconcilerFooterProps): ReactElement {
  const allResolved = unresolvedCount === 0

  return (
    <div className={`flex-none border-t px-4 py-3 flex flex-wrap items-center gap-3 ${border.base} ${theme.accent}`}>
      {/* Action buttons: primary first, then the secondary action (same order as the Settings group bar) */}
      <Button variant="primary" onClick={() => onSave(canonicalRecord)} disabled={!allResolved}>
        Save Canonical Record
      </Button>
      <Button onClick={onCancel}>Cancel</Button>

      {/* Status indicator */}
      <div className="ml-auto">
        {allResolved ? (
          <Pill tone="success">All conflicts resolved</Pill>
        ) : (
          <Pill tone="warning">
            {unresolvedCount} field{unresolvedCount !== 1 ? "s" : ""} still need a value
          </Pill>
        )}
      </div>
    </div>
  )
}
