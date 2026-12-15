/**
 * PROPOSED (not approved). Selectable chip backed by a real radio or checkbox input (visually hidden), for
 * short choice sets such as "Volumes / Issues". Selected, disabled and keyboard-focus states.
 */
import React, { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../primitives/cx";

export interface ChoiceChipProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> {
  type?: "radio" | "checkbox";
  label: ReactNode;
}

export const ChoiceChip = ({ type = "radio", label, className, disabled, ...rest }: ChoiceChipProps) => (
  <label className={cx("inline-block", disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer", className)}>
    <input type={type} disabled={disabled} className="peer sr-only" {...rest} />
    <span className="block select-none rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 transition-colors peer-checked:border-slate-700 peer-checked:bg-slate-700 peer-checked:font-medium peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-slate-400 peer-focus-visible:ring-offset-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:peer-checked:border-slate-300 dark:peer-checked:bg-slate-300 dark:peer-checked:text-slate-900 dark:peer-focus-visible:ring-offset-slate-900">
      {label}
    </span>
  </label>
);
