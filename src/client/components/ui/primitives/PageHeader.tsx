/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Canonical PageHeader for the "page-header" role.
 *
 * Evidence: 7 of 9 h1s use `text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl` (two token orders);
 * proposal swaps gray-900 for slate-900.
 */
import React, { ReactNode } from "react";

export interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Right-aligned actions (buttons). */
  actions?: ReactNode;
}

export const PageHeader = ({ title, subtitle, actions }: PageHeaderProps) => (
  <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </header>
);
