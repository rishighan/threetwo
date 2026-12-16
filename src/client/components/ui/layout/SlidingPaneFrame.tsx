/**
 * The one layout of a sliding panel's content, inside a `ThemedSlidingPane` with `hideHeader` and `bare`: the approved `OverlayHeader`
 * (eyebrow = context, title = the panel's name or the issue, optional status line, Close at the far right), a scrolling body and, only
 * where the panel has Save/Cancel-style actions, a pinned `OverlayFooter` passed as `footer`.
 *
 * The pane (react-modal `role="dialog"`) is named by the visible title: react-sliding-pane does not forward aria props, so the dialog's
 * `aria-labelledby` is pointed at the title id (and `aria-describedby` at the eyebrow) while the frame is mounted.
 * Match drawers (`MatchDrawer`) follow the same anatomy with a pinned search form in the body.
 */
import React, { ReactNode, useEffect, useId, useRef } from "react";
import { OverlayHeader } from "../primitives";

export interface SlidingPaneFrameProps {
  eyebrow: ReactNode;
  title: ReactNode;
  status?: ReactNode;
  onClose: () => void;
  /** A pinned OverlayFooter, only for panels with Save/Cancel-style actions. */
  footer?: ReactNode;
  children: ReactNode;
}

export const SlidingPaneFrame = ({ eyebrow, title, status, onClose, footer, children }: SlidingPaneFrameProps) => {
  const titleId = useId();
  const eyebrowId = useId();
  const statusId = useId();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = root.current?.closest<HTMLElement>('[role="dialog"]');
    if (!dialog) return;
    dialog.setAttribute("aria-labelledby", titleId);
    dialog.setAttribute("aria-describedby", eyebrowId);
    return () => {
      if (dialog.getAttribute("aria-labelledby") === titleId) dialog.removeAttribute("aria-labelledby");
      if (dialog.getAttribute("aria-describedby") === eyebrowId) dialog.removeAttribute("aria-describedby");
    };
  }, [titleId, eyebrowId]);

  return (
    <div ref={root} className="flex h-full min-h-0 flex-col">
      <OverlayHeader
        titleId={titleId}
        eyebrowId={eyebrowId}
        statusId={statusId}
        eyebrow={eyebrow}
        title={title}
        status={status}
        onClose={onClose}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-4">{children}</div>
      {footer}
    </div>
  );
};

export default SlidingPaneFrame;
