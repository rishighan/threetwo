/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Boxed form control: bordered white/slate-800 box, slate focus ring.
 */
import React, { TextareaHTMLAttributes } from "react";
import { cx } from "../primitives/cx";
import { Invalid, bad, control, ok } from "./controlStyles";

/**
 * The TextArea class recipe, for third-party textareas that render their own <textarea>
 * (e.g. react-textarea-autosize) so they look identical to TextArea.
 */
export const textAreaClassName = (invalid?: boolean, className?: string): string =>
  cx(control, "resize-y", invalid ? bad : ok, className);

export const TextArea = ({ className, rows = 4, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & Invalid) => (
  <textarea rows={rows} className={textAreaClassName(!!rest["aria-invalid"], className)} {...rest} />
);
