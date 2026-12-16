/**
 * Selectable chip backed by a real radio or checkbox input (visually hidden), for
 * short choice sets such as "Volumes / Issues". Selected, disabled and keyboard-focus states.
 */
import React, { InputHTMLAttributes, ReactNode } from "react";
import { cx } from "../primitives/cx";

export interface ChoiceChipProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "children" | "size"> {
  type?: "radio" | "checkbox";
  label: ReactNode;
  /** md (default): text-sm chip. sm: compact text-xs chip, the same height and type as a Button `sm` beside it. */
  size?: "sm" | "md";
}

/** Padding and type per size; sm matches Button sm (`px-2.5 py-1.5 text-xs leading-[18px]`). */
const chipSizes = {
  sm: "px-2.5 py-1.5 text-xs leading-[18px]",
  md: "px-3 py-1.5 text-sm",
} as const;

export const ChoiceChip = ({ type = "radio", label, className, disabled, size = "md", ...rest }: ChoiceChipProps) => (
  <label className={cx("inline-block", disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer", className)}>
    <input type={type} disabled={disabled} className="peer sr-only" {...rest} />
    <span className={cx("block select-none rounded-lg border border-slate-300 bg-white text-slate-700", chipSizes[size], "transition-colors peer-checked:border-slate-700 peer-checked:bg-slate-700 peer-checked:font-medium peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-slate-400 peer-focus-visible:ring-offset-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:peer-checked:border-slate-300 dark:peer-checked:bg-slate-300 dark:peer-checked:text-slate-900 dark:peer-focus-visible:ring-offset-slate-900")}>
      {label}
    </span>
  </label>
);
