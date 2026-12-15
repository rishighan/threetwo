/**
 * PROPOSED (not approved). Form controls, Alternative B: "flat / underline".
 * Filled slate background with a bottom rule that thickens on focus, small uppercase label (the app's eyebrow
 * style). Closest to ConnectionForm's filled `bg-slate-100 dark:bg-slate-400 rounded-md border-none` inputs.
 */
import React, { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cx } from "../cx";
import { FieldProps, SourceBadge, useFieldWiring } from "./shared";

const control =
  "block w-full rounded-t-md border-0 border-b-2 bg-slate-100 px-2 pt-2 pb-1.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:bg-slate-50 focus:outline-none disabled:cursor-not-allowed disabled:border-dotted disabled:bg-transparent disabled:text-slate-500 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500 dark:focus:bg-slate-700 dark:disabled:bg-transparent";
const ok = "border-slate-300 focus:border-slate-800 dark:border-slate-600 dark:focus:border-slate-200";
const bad = "border-red-500 focus:border-red-600 dark:border-red-400";

export const Field = ({ label, help, error, required, disabled, source, badge, children }: FieldProps) => {
  const { id, helpId, errorId, control: wiring } = useFieldWiring({ help, error, required, disabled });
  return (
    <div>
      <div className="mb-1 flex items-center gap-2">
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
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
      {help && (
        <p id={helpId} className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {help}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-xs font-medium text-red-600 dark:text-red-400">
          {error}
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
    <select className={cx(control, "appearance-none pr-8", rest["aria-invalid"] ? bad : ok, className)} {...rest}>
      {children}
    </select>
    <i
      aria-hidden="true"
      className="icon-[solar--alt-arrow-down-linear] pointer-events-none absolute top-1/2 right-2 h-4 w-4 -translate-y-1/2 text-slate-500"
    />
  </div>
);

export interface ToggleProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean | "true" | "false";
}

/** Switch with On/Off text, green when on (the app's action colour). role="switch"; Space/Enter toggle. */
export const Toggle = ({ checked, onChange, disabled, ...rest }: ToggleProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className={cx(
      "inline-flex items-center gap-2 rounded-md px-1 py-0.5 text-xs font-semibold uppercase tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 disabled:cursor-not-allowed disabled:opacity-50",
      checked ? "text-green-700 dark:text-green-300" : "text-slate-500 dark:text-slate-400",
      rest["aria-invalid"] && "ring-2 ring-red-500",
    )}
    {...rest}
  >
    <span
      aria-hidden="true"
      className={cx(
        "relative inline-flex h-4 w-8 items-center rounded-full transition-colors",
        checked ? "bg-green-500 dark:bg-green-400" : "bg-slate-300 dark:bg-slate-600",
      )}
    >
      <span
        className={cx(
          "inline-block h-3 w-3 rounded-full bg-white transition-transform dark:bg-slate-900",
          checked ? "translate-x-4.5" : "translate-x-0.5",
        )}
      />
    </span>
    <span aria-hidden="true">{checked ? "On" : "Off"}</span>
  </button>
);
