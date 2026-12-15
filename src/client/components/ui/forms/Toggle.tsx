/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Boxed form control: bordered white/slate-800 box, slate focus ring.
 */
import React from "react";
import { cx } from "../primitives/cx";

export interface ToggleProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Needed when the toggle is not inside a Field (no <label>). */
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
}

/** Switch: a button with role="switch"; Space/Enter toggle (native button behaviour). */
export const Toggle = ({ checked, onChange, disabled, ...rest }: ToggleProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cx(
      "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:focus-visible:ring-offset-slate-900",
      checked ? "border-slate-700 bg-slate-700 dark:border-slate-300 dark:bg-slate-300" : "border-slate-300 bg-slate-200 dark:border-slate-600 dark:bg-slate-700",
      rest["aria-invalid"] && "ring-2 ring-red-500",
    )}
    {...rest}
  >
    <span
      aria-hidden="true"
      className={cx(
        "inline-block h-4 w-4 rounded-full bg-white shadow transition-transform dark:bg-slate-900",
        checked ? "translate-x-6" : "translate-x-1",
      )}
    />
  </button>
);
