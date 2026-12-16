/** Shared class recipe for text-like controls (Input, TextArea, Select). Approved 2026-12-15, boxed style. Fill = `foundations.surface.control` (slate-800 dark, white light), border slate-600 / slate-300; placeholder slate-500 light / slate-400 dark (4.5:1). */
export const control =
  "block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-400 dark:disabled:bg-slate-900 dark:disabled:text-slate-500";
export const ok = "border-slate-300 focus:border-slate-500 focus:ring-slate-400/40 dark:border-slate-600 dark:focus:border-slate-400";
export const bad = "border-red-500 focus:border-red-500 focus:ring-red-400/40 dark:border-red-400";

/** Border/ring fragments for non-input boxed controls (e.g. a themed react-select). */
export const boxIdle = "border-slate-300 dark:border-slate-600";
export const boxFocused = "border-slate-500 ring-2 ring-slate-400/40 dark:border-slate-400";

export type Invalid = { "aria-invalid"?: boolean | "true" | "false" };
