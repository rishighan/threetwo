/** Quiet centred block for a list or area with nothing to show: optional icon, message and action. */
import React, { ReactNode } from "react";

export interface EmptyStateProps {
  title: ReactNode;
  message?: ReactNode;
  /** Full Iconify class. */
  icon?: string;
  /** Optional call to action (e.g. a Button). */
  action?: ReactNode;
}

export const EmptyState = ({ title, message, icon, action }: EmptyStateProps) => (
  <div className="rounded-lg border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-600">
    {icon && <i aria-hidden="true" className={`${icon} mx-auto mb-3 block h-8 w-8 text-slate-400 dark:text-slate-500`} />}
    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{title}</p>
    {message && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{message}</p>}
    {action && <div className="mt-4 flex justify-center">{action}</div>}
  </div>
);
