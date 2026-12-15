/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Boxed form control: bordered white/slate-800 box, slate focus ring.
 */
import React, { InputHTMLAttributes } from "react";
import { cx } from "../primitives/cx";
import { Invalid, bad, control, ok } from "./controlStyles";

export const Input = ({ className, ...rest }: InputHTMLAttributes<HTMLInputElement> & Invalid) => (
  <input className={cx(control, rest["aria-invalid"] ? bad : ok, className)} {...rest} />
);
