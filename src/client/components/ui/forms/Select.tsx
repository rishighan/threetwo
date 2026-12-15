/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Boxed form control: bordered white/slate-800 box, slate focus ring.
 */
import React, { SelectHTMLAttributes } from "react";
import { cx } from "../primitives/cx";
import { Invalid, bad, control, ok } from "./controlStyles";

export const Select = ({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & Invalid) => (
  <div className="relative">
    <select className={cx(control, "appearance-none pr-9", rest["aria-invalid"] ? bad : ok, className)} {...rest}>
      {children}
    </select>
    <i
      aria-hidden="true"
      className="icon-[solar--alt-arrow-down-bold-duotone] pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500"
    />
  </div>
);
