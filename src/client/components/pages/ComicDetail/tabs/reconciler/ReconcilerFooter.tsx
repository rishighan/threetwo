import React, { ReactElement } from "react"
import { CanonicalRecord } from "./useReconciler"
import { Button } from "../../../../ui/primitives"
import { Icon } from "../../../../ui/primitives";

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
    <div className="flex-none border-t border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between bg-theme-light-accent dark:bg-theme-dark-accent">
      {/* Status indicator */}
      <div className="text-sm">
        {allResolved ? (
          <span className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
            <Icon icon="icon-[solar--check-circle-bold-duotone]" size="sm" />
            All conflicts resolved
          </span>
        ) : (
          <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
            <Icon icon="icon-[solar--danger-triangle-bold-duotone]" size="sm" />
            {unresolvedCount} field{unresolvedCount !== 1 ? "s" : ""} still need a value
          </span>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button variant="primary" onClick={() => onSave(canonicalRecord)} disabled={!allResolved}>
          Save Canonical Record
        </Button>
      </div>
    </div>
  )
}

