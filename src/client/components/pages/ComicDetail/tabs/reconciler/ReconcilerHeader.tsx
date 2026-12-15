import React, { ReactElement } from "react"
import { SourceKey } from "./useReconciler"
import { Badge, Button, IconButton, SectionHeading } from "../../../../ui/primitives"
import { ChoiceChip } from "../../../../ui/forms"
import {
  FilterMode,
  SourceBadge,
} from "./reconciler.utils"
import { Icon } from "../../../../ui/primitives";

/**
 * Props for the ReconcilerHeader component.
 */
interface ReconcilerHeaderProps {
  /** Number of unresolved conflicts */
  unresolvedCount: number
  /** Current filter mode */
  filter: FilterMode
  /** Callback when filter changes */
  onFilterChange: (mode: FilterMode) => void
  /** Callback when reset is clicked */
  onReset: () => void
  /** Callback when close is clicked */
  onClose: () => void
  /** Active sources that have contributed data */
  activeSources: SourceKey[]
  /** Grid column template for layout */
  gridCols: string
  /** Callback when "Use all" is clicked for a source */
  onSetBaseSource: (source: SourceKey) => void
}

/**
 * Header section of the ReconcilerDrawer containing:
 * - Title and unresolved conflict badge
 * - Filter controls (all/conflicts/unresolved)
 * - Reset and close buttons
 * - Source column headers with "Use all" actions
 *
 * @example
 * ```tsx
 * <ReconcilerHeader
 *   unresolvedCount={3}
 *   filter="conflicts"
 *   onFilterChange={setFilter}
 *   onReset={reset}
 *   onClose={() => setOpen(false)}
 *   activeSources={["comicvine", "metron"]}
 *   gridCols="180px repeat(2, minmax(0, 1fr))"
 *   onSetBaseSource={setBaseSource}
 * />
 * ```
 */
export function ReconcilerHeader({
  unresolvedCount,
  filter,
  onFilterChange,
  onReset,
  onClose,
  activeSources,
  gridCols,
  onSetBaseSource,
}: ReconcilerHeaderProps): ReactElement {
  const filterModes: FilterMode[] = ["all", "conflicts", "unresolved"]
  const filterModeIcons: Record<FilterMode, string> = {
    all: "icon-[solar--list-bold-duotone]",
    conflicts: "icon-[solar--danger-triangle-bold-duotone]",
    unresolved: "icon-[solar--danger-circle-bold-duotone]",
  }

  return (
    <div className="flex-none border-b border-slate-200 dark:border-slate-700 px-4 pt-3 pb-3">
      {/* Title + controls */}
      <SectionHeading
        actions={
          <>
            <fieldset className="flex min-w-0 items-center gap-2 border-0 p-0">
              <legend className="sr-only">Show fields</legend>
              {filterModes.map((mode) => (
                <ChoiceChip
                  key={mode}
                  name="reconciler-filter"
                  value={mode}
                  checked={filter === mode}
                  onChange={() => onFilterChange(mode)}
                  className="capitalize"
                  label={
                    <span className="inline-flex items-center gap-1.5">
                      <Icon icon={filterModeIcons[mode]} size="sm" className="block" />
                      {mode}
                      {mode === "unresolved" && unresolvedCount > 0 && (
                        <Badge size="sm" tone="warning" emphasis="solid">
                          {unresolvedCount}
                        </Badge>
                      )}
                    </span>
                  }
                />
              ))}
            </fieldset>

            <Button onClick={onReset} title="Reset all selections">
              Reset
            </Button>

            <IconButton icon="icon-[solar--close-square-bold-duotone]" label="Close" onClick={onClose} />
          </>
        }
      >
        Reconcile Metadata
      </SectionHeading>

      {/* Source column headers */}
      <div className="grid gap-2" style={{ gridTemplateColumns: gridCols }}>
        <div aria-hidden="true" />
        {activeSources.map((src) => (
          <div key={src} className="flex flex-col gap-1.5">
            <SourceBadge source={src} />
            <Button variant="ghost" size="sm" className="self-start" onClick={() => onSetBaseSource(src)}>
              Use all ↓
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
