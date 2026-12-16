/**
 * APPROVED 2026-12-16 (see ui/APPROVED.md; owner "yes" to one footer anatomy for drawers and modals).
 * Canonical OverlayFooter for the "overlay-footer" role.
 *
 * Evidence: lifted from the reconciler drawer's pinned action bar (ghost "Reset to saved" on the left; Save then Cancel
 * grouped on the right). A drawer and a modal share it; only the container's width and position differ.
 */
import React, { ReactNode } from "react";
import { border, surface, text, type } from "../foundations";
import { cx } from "./cx";

export interface OverlayFooterProps {
  /** Left slot: one tertiary action (ghost Button), e.g. "Reset to saved". */
  start?: ReactNode;
  /** Optional short status before the actions in the right group (text-sm muted). */
  status?: ReactNode;
  /** Right group: the actions in the project's order, primary first (Save, then Cancel). */
  children?: ReactNode;
  /** Width bound of the inner row, e.g. `max-w-6xl` in a full-screen drawer. A modal leaves it out. */
  maxWidthClassName?: string;
}

/** Pinned action bar: sits outside the scrolling body and is `sticky bottom-0`, so it is always visible. */
export const OverlayFooter = ({ start, status, children, maxWidthClassName }: OverlayFooterProps) => (
  <div className={`sticky bottom-0 flex-none border-t ${border.base} ${surface.base}`}>
    <div className={cx("mx-auto flex w-full flex-wrap items-center gap-3", maxWidthClassName, "px-6 py-3")}>
      {start}
      <div className="ml-auto flex flex-wrap items-center justify-end gap-3">
        {status != null && status !== false && <span className={`${type.body} ${text.muted}`}>{status}</span>}
        {children}
      </div>
    </div>
  </div>
);
