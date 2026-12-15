/**
 * PROPOSED (not approved). Canonical Divider for the "divider" role.
 *
 * Evidence: `h-px flex-1 bg-slate-200 dark:bg-slate-400` (3) and `bg-theme-light-accent dark:bg-theme-dark-accent` (1)
 * hairlines next to a label; 3 bare <hr> with no classes.
 */
import React, { ReactNode } from "react";

export interface DividerProps {
  /** Optional label shown before the rule. */
  label?: ReactNode;
}

export const Divider = ({ label }: DividerProps) =>
  label ? (
    <div role="separator" className="my-4 flex items-center gap-4">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
    </div>
  ) : (
    <hr className="my-4 border-slate-200 dark:border-slate-700" />
  );
