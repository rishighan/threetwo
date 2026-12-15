/**
 * PROPOSED (not approved). Canonical Progress for the "progress" role; folds ProgressBar
 * (`w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden` + `bg-blue-600 dark:bg-blue-500 h-3 rounded-full`).
 * Its `animate-shimmer` class generates no CSS (no such animation in the Tailwind config), so it is dropped.
 */
import React, { ReactNode } from "react";

export interface ProgressProps {
  value: number;
  max: number;
  /** Visible label; also the accessible name. */
  label: ReactNode;
}

export const Progress = ({ value, max, label }: ProgressProps) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
        <span className="font-semibold text-slate-900 dark:text-white">{pct}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${pct}%`}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
      >
        <div className="h-2 rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};
