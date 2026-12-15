/**
 * APPROVED 2026-12-15 (see ui/APPROVED.md). Canonical Spinner and Skeleton for the "skeleton-spinner" role.
 *
 * Evidence: only 3 sites: MatchPanel `animate-spin rounded-full h-4|h-8 w-4|w-8 border-b-2 border-green-600`
 * and a spinning icon in MatchResultCard. No skeletons exist today (Skeleton is a proposal with no call sites).
 */
import React from "react";
import { cx } from "./cx";

export interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  /** Announced to screen readers. */
  label?: string;
}

const spinnerSize = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-8 w-8" };

export const Spinner = ({ size = "md", label = "Loading" }: SpinnerProps) => (
  <span role="status" className="inline-flex items-center">
    <span
      aria-hidden="true"
      className={cx(spinnerSize[size], "animate-spin rounded-full border-2 border-slate-300 border-t-slate-700 dark:border-slate-600 dark:border-t-slate-200")}
    />
    <span className="sr-only">{label}</span>
  </span>
);

export interface SkeletonProps {
  /** Size/shape utilities, e.g. "h-4 w-48" or "h-48 w-32 rounded-md". */
  className?: string;
}

/** Decorative placeholder; pair it with a Spinner or aria-busy on the region that is loading. */
export const Skeleton = ({ className }: SkeletonProps) => (
  <span aria-hidden="true" className={cx("block animate-pulse rounded bg-slate-200 dark:bg-slate-700", className ?? "h-4 w-full")} />
);
