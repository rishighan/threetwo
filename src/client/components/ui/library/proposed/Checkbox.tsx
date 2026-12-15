/**
 * PROPOSED (not approved). Checkbox with a visible label, sized to the form controls.
 */
import React, { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../../primitives/cx";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children"> {
  label: ReactNode;
}

export const Checkbox = ({ label, className, disabled, ...rest }: CheckboxProps) => (
  <label className={cx("inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200", disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer", className)}>
    <input
      type="checkbox"
      disabled={disabled}
      className="h-4 w-4 rounded border-slate-300 accent-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 dark:border-slate-600 dark:accent-slate-300 dark:focus-visible:ring-offset-slate-900"
      {...rest}
    />
    <span>{label}</span>
  </label>
);
