/**
 * PROPOSED (not approved). Form controls, Alternative A: "boxed".
 * Bordered white/slate-800 boxes, label above, slate focus ring. Closest to the Settings page's current
 * `inputClass` (rounded-lg border p-2 text-sm) but slate-only and with real focus/error states.
 */
import React, { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cx } from "../cx";
import { FieldProps, SourceBadge, useFieldWiring } from "./shared";

const control =
  "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:disabled:bg-slate-900 dark:disabled:text-slate-500";
const ok = "border-slate-300 focus:border-slate-500 focus:ring-slate-400/40 dark:border-slate-600 dark:focus:border-slate-400";
const bad = "border-red-500 focus:border-red-500 focus:ring-red-400/40 dark:border-red-400";

export const Field = ({ label, help, error, required, disabled, source, badge, children }: FieldProps) => {
  const { id, helpId, errorId, control: wiring } = useFieldWiring({ help, error, required, disabled });
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600 dark:text-red-400">
              *
            </span>
          )}
        </label>
        {badge ?? (source && <SourceBadge source={source} />)}
      </div>
      {children(wiring)}
      {error && (
        <p id={errorId} className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400">
          <i aria-hidden="true" className="icon-[solar--danger-circle-bold] h-4 w-4" />
          {error}
        </p>
      )}
      {help && (
        <p id={helpId} className="text-xs text-slate-500 dark:text-slate-400">
          {help}
        </p>
      )}
    </div>
  );
};

type Invalid = { "aria-invalid"?: boolean | "true" | "false" };

export const Input = ({ className, ...rest }: InputHTMLAttributes<HTMLInputElement> & Invalid) => (
  <input className={cx(control, rest["aria-invalid"] ? bad : ok, className)} {...rest} />
);

export const TextArea = ({ className, rows = 4, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & Invalid) => (
  <textarea rows={rows} className={cx(control, "resize-y", rest["aria-invalid"] ? bad : ok, className)} {...rest} />
);

export const Select = ({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & Invalid) => (
  <div className="relative">
    <select className={cx(control, "appearance-none pr-9", rest["aria-invalid"] ? bad : ok, className)} {...rest}>
      {children}
    </select>
    <i
      aria-hidden="true"
      className="icon-[solar--alt-arrow-down-bold] pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
    />
  </div>
);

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
