/**
 * PROPOSED (not approved). Canonical ValueCard for the "value-card" role: one selectable candidate value from one
 * source, in a single-choice set (the reconciler's per-source alternates).
 *
 * Evidence: the reconciler drawer's per-source value buttons (`aria-pressed`, slate ring when chosen, source marker
 * above the value, text or cover image), which have no approved component (ChoiceChip is a short label only).
 * States: alternate (quiet), selected (slate ring + check), conflict (amber dashed border: no value chosen yet in the
 * set), disabled. Not used in app code until approved.
 */
import React, { ReactNode } from "react";
import { cx } from "../../primitives/cx";

export interface ValueCardProps {
  /** Short source name shown above the value (e.g. "CV"); also the accessible prefix unless `sourceLabel` is given. */
  source: ReactNode;
  /** Long source name read by screen readers (e.g. "ComicVine"). */
  sourceLabel?: string;
  /** The value: text, or an <img> for a cover. */
  children: ReactNode;
  selected?: boolean;
  /** The set this card belongs to has no chosen value yet. */
  conflict?: boolean;
  disabled?: boolean;
  /** Clamp long text to two lines. */
  longText?: boolean;
  onSelect?: () => void;
}

export const ValueCard = ({ source, sourceLabel, children, selected = false, conflict = false, disabled = false, longText = false, onSelect }: ValueCardProps) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled}
    onClick={onSelect}
    className={cx(
      "flex w-full min-w-0 flex-col gap-0.5 rounded-md border px-2 py-1.5 text-left text-xs transition-colors",
      "focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:focus-visible:ring-slate-300",
      selected
        ? "border-slate-700 bg-white text-slate-700 dark:border-slate-300 dark:bg-slate-800 dark:text-slate-200"
        : conflict
          ? "border-dashed border-amber-400 text-slate-500 dark:border-amber-500 dark:text-slate-400"
          : "border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-400",
      !selected && !disabled && "hover:border-slate-300 hover:bg-slate-50 dark:hover:border-slate-600 dark:hover:bg-slate-700",
      disabled && "cursor-not-allowed opacity-50",
    )}
  >
    <span aria-hidden={sourceLabel ? true : undefined} className="flex items-center gap-1 font-medium text-slate-500 dark:text-slate-400">
      {source}
      {selected && <i aria-hidden="true" className="icon-[solar--check-circle-bold-duotone] h-4 w-4 text-slate-700 dark:text-slate-200" />}
    </span>
    {sourceLabel && <span className="sr-only">{sourceLabel}: </span>}
    <span className={cx("block", longText ? "line-clamp-2 whitespace-normal" : "truncate")}>{children}</span>
  </button>
);
