/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Field: label + control + help + error + source badge slot.
 * Also holds the shared wiring (ids, aria-describedby/aria-invalid) and the setting-source badge.
 */
import React, { ReactNode, useId } from "react";
import { cx } from "../primitives/cx";

/** Where a setting's current value comes from (settings registry: database, environment, or built-in default). */
export type SettingSource = "db" | "env" | "default";

const envClass = "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";

/**
 * Only an environment-sourced value gets a badge (`db` and `default` render nothing: the Reset button marks
 * customised rows). The env badge names the variable (`envKey`, monospace); never the value.
 */
export const SourceBadge = ({ source, envKey }: { source: SettingSource; envKey?: string }) => {
  if (source !== "env") return null;
  return (
    <span
      title={envKey ? `Value comes from the environment variable ${envKey}` : "Value set by an environment variable (overrides the database)"}
      className={cx("inline-flex items-center rounded-md px-1.5 py-0.5 text-xs font-medium", envKey && "font-hasklig", envClass)}
    >
      <span className="sr-only">Source: </span>
      {envKey ?? "From environment"}
    </span>
  );
};

/** Props a Field hands to its control so label, help and error are announced. */
export interface ControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
  disabled?: boolean;
}

export interface FieldProps {
  label: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Built-in source badge (db/env/default). */
  source?: SettingSource;
  /** Environment variable name shown on the `env` badge. */
  envKey?: string;
  /** Custom badge content instead of `source`. Sits right after the label. */
  badge?: ReactNode;
  /** Row action (e.g. Reset) aligned to the right end of the label row, apart from the badges. */
  action?: ReactNode;
  /** Render the control with the wiring props. */
  children: (control: ControlProps) => ReactNode;
}

/** Compute ids and aria wiring once; every control uses it. */
export const useFieldWiring = ({ help, error, required, disabled }: Pick<FieldProps, "help" | "error" | "required" | "disabled">) => {
  const id = useId();
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [errorId, helpId].filter(Boolean).join(" ") || undefined;
  const control: ControlProps = {
    id,
    "aria-describedby": describedBy,
    ...(error ? { "aria-invalid": true as const } : {}),
    required,
    disabled,
  };
  return { id, helpId, errorId, control };
};

export const Field = ({ label, help, error, required, disabled, source, envKey, badge, action, children }: FieldProps) => {
  const { id, helpId, errorId, control: wiring } = useFieldWiring({ help, error, required, disabled });
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <label id={`${id}-label`} htmlFor={id} className="text-sm font-medium text-slate-700 dark:text-slate-200">
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-red-600 dark:text-red-400">
                *
              </span>
            )}
          </label>
          {badge ?? (source && <SourceBadge source={source} envKey={envKey} />)}
        </div>
        {action}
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
