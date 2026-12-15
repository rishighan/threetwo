/** Story-only helpers for the Proposed pages. Not part of the library. */
import React, { ReactNode } from "react";

export const proposedParameters = { layout: "padded" } as const;

/** One-line description of the role, shown above the examples. */
export const Description = ({ children }: { children: ReactNode }) => (
  <p className="mb-4 max-w-3xl text-sm text-slate-600 dark:text-slate-300">{children}</p>
);

/** A labelled row of examples. */
export const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="mb-4">
    <p className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
    <div className="flex flex-wrap items-start gap-3">{children}</div>
  </div>
);
