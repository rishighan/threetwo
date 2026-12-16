/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Boxed form control: bordered white/slate-800 box, slate focus ring.
 */
import React, { SelectHTMLAttributes } from "react";
import { cx } from "../primitives/cx";
import { Invalid, bad, control, ok } from "./controlStyles";
import { Icon } from "../primitives";

export const Select = ({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & Invalid) => (
  <div className="relative">
    <select className={cx(control, "appearance-none pr-9", rest["aria-invalid"] ? bad : ok, className)} {...rest}>
      {children}
    </select>
    <Icon icon="icon-[solar--alt-arrow-down-linear]" size="sm" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
  </div>
);
