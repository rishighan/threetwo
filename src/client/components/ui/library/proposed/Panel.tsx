/**
 * PROPOSED (not approved). Canonical Panel for the "panel" role.
 *
 * Evidence: surfaces are `rounded-lg` (80) / `rounded-md` (84) with `border-slate-200 dark:border-slate-700`,
 * `bg-white dark:bg-slate-800`, headers/footers `border-b|t border-slate-200 px-4 py-3`, and the card-* state tokens
 * (bg-card-wanted, bg-card-missing, ...) used by Carda and LibraryStatistics.
 */
import React, { ReactNode } from "react";
import { cx } from "../../primitives/cx";

export type PanelState = "wanted" | "delete" | "scraped" | "uncompressed" | "imported" | "missing" | "info";

const stateBg: Record<PanelState, string> = {
  wanted: "bg-card-wanted",
  delete: "bg-card-delete",
  scraped: "bg-card-scraped",
  uncompressed: "bg-card-uncompressed",
  imported: "bg-card-imported",
  missing: "bg-card-missing",
  info: "bg-card-info",
};

export interface PanelProps {
  /** Header title (rendered as h3 unless `titleAs` is given). */
  title?: ReactNode;
  titleAs?: "h2" | "h3" | "h4";
  /** Right-aligned header content, e.g. buttons. */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Card-state colour token (light background; text stays slate-900 for contrast in both themes). */
  state?: PanelState;
  className?: string;
  children: ReactNode;
}

export const Panel = ({ title, titleAs: TitleTag = "h3", actions, footer, state, className, children }: PanelProps) => (
  <section
    className={cx(
      "overflow-hidden rounded-lg border",
      state
        ? cx(stateBg[state], "border-transparent text-slate-900")
        : "border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200",
      className,
    )}
  >
    {(title || actions) && (
      <header
        className={cx(
          "flex items-center justify-between gap-3 border-b px-4 py-3",
          state ? "border-black/10" : "border-slate-200 dark:border-slate-700",
        )}
      >
        {title && <TitleTag className="text-sm font-semibold">{title}</TitleTag>}
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>
    )}
    <div className="p-4">{children}</div>
    {footer && (
      <footer
        className={cx(
          "flex items-center justify-end gap-2 border-t px-4 py-3",
          state ? "border-black/10" : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40",
        )}
      >
        {footer}
      </footer>
    )}
  </section>
);
