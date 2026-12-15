/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Boxed form control: bordered white/slate-800 box, slate focus ring.
 */
import React, { InputHTMLAttributes } from "react";
import { cx } from "../primitives/cx";
import { Invalid, bad, control, ok } from "./controlStyles";

/** Number fields show no browser stepper; keyboard arrows, min/max validation and the numeric keypad still work. */
const noSpinner =
  "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

export const Input = ({ className, onWheel, ...rest }: InputHTMLAttributes<HTMLInputElement> & Invalid) => (
  <input
    className={cx(control, rest["aria-invalid"] ? bad : ok, rest.type === "number" && noSpinner, className)}
    // A focused number input would otherwise change value on trackpad/wheel scroll.
    onWheel={rest.type === "number" ? (e) => { e.currentTarget.blur(); onWheel?.(e); } : onWheel}
    {...rest}
  />
);
