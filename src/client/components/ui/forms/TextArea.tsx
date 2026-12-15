/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Boxed form control: bordered white/slate-800 box, slate focus ring.
 */
import React, { TextareaHTMLAttributes } from "react";
import { cx } from "../primitives/cx";
import { Invalid, bad, control, ok } from "./controlStyles";

export const TextArea = ({ className, rows = 4, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & Invalid) => (
  <textarea rows={rows} className={cx(control, "resize-y", rest["aria-invalid"] ? bad : ok, className)} {...rest} />
);
