/**
 * PROPOSED (not approved). Shared wiring for both form-control alternatives (design call 14):
 * ids, aria-describedby/aria-invalid, and the setting-source badge.
 */
import React, { ReactNode, useId } from "react";
import { cx } from "../cx";

/** Where a setting's current value comes from (settings registry: database, environment, or built-in default). */
export type SettingSource = "db" | "env" | "default";

const sourceStyle: Record<SettingSource, { label: string; title: string; className: string }> = {
  db: {
    label: "DB",
    title: "Value saved in the database",
    className: "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200",
  },
  env: {
    label: "ENV",
    title: "Value set by an environment variable (overrides the database)",
    className: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  },
  default: {
    label: "Default",
    title: "Built-in default value",
    className: "border border-slate-300 text-slate-500 dark:border-slate-600 dark:text-slate-400",
  },
};

export const SourceBadge = ({ source }: { source: SettingSource }) => {
  const s = sourceStyle[source];
  return (
    <span title={s.title} className={cx("inline-flex items-center rounded-md px-1.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide", s.className)}>
      <span className="sr-only">Source: </span>
      {s.label}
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
  /** Custom badge content instead of `source`. */
  badge?: ReactNode;
  /** Render the control with the wiring props. */
  children: (control: ControlProps) => ReactNode;
}

/** Compute ids and aria wiring once; both alternatives use it. */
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
