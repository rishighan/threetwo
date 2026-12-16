/**
 * APPROVED 2026-12-16 (see ui/APPROVED.md; owner "yes" to one header anatomy for drawers and modals).
 * Canonical OverlayHeader for the "overlay-header" role.
 *
 * Evidence: lifted from the reconciler drawer header (eyebrow, SectionHeading h2 title with Close at the far right of the
 * title row, one status line). A drawer and a modal share it; only the container's width and position differ.
 */
import React, { ReactNode, useId } from "react";
import { border, text, type } from "../foundations";
import { IconButton } from "./Button";
import { cx } from "./cx";
import { SectionHeading, eyebrowClass } from "./SectionHeading";

export interface OverlayHeaderProps {
  /** The overlay's title (h2, text-xl semibold). */
  title: ReactNode;
  /** Close handler; Close is an IconButton at the far right of the title row. */
  onClose: () => void;
  /** Accessible name of the Close button. */
  closeLabel?: string;
  /**
   * Small uppercase label above the title (what kind of overlay this is). A string or any inline node, e.g. text plus a `SourceMark` xs logo
   * ("Match metadata on [logo]"); give a logo an accessible name (`SourceMark` does) so `aria-describedby={eyebrowId}` reads it.
   */
  eyebrow?: ReactNode;
  /** One status line under the title (text-sm). */
  status?: ReactNode;
  /** Status line is a polite live region (`role="status"`) when it conveys changing state. Default true. */
  statusLive?: boolean;
  /** Replaces the status line's muted colour, e.g. `foundations.conflictText` while conflicts remain. */
  statusColorClassName?: string;
  /** Optional static description under the title / status (text-sm muted). */
  description?: ReactNode;
  /** id of the title; point the container's `aria-labelledby` at it. Generated when omitted. */
  titleId?: string;
  /** id of the eyebrow; add it to the container's `aria-describedby` so the kind of task is announced with the status. */
  eyebrowId?: string;
  /** id of the status line; point the container's (or Save's) `aria-describedby` at it. */
  statusId?: string;
  /** id of the description; point the container's `aria-describedby` at it. */
  descriptionId?: string;
  /** Width bound of the inner row, e.g. `max-w-6xl` in a full-screen drawer. A modal leaves it out. */
  maxWidthClassName?: string;
}

export const OverlayHeader = ({
  title,
  onClose,
  closeLabel = "Close",
  eyebrow,
  status,
  statusLive = true,
  statusColorClassName,
  description,
  titleId,
  eyebrowId,
  statusId,
  descriptionId,
  maxWidthClassName,
}: OverlayHeaderProps) => {
  const fallbackId = useId();
  return (
    <div className={`flex-none border-b ${border.base}`}>
      <div className={cx("mx-auto w-full", maxWidthClassName, "px-6 pt-4 pb-3")}>
        {eyebrow && <p id={eyebrowId} className={eyebrowClass}>{eyebrow}</p>}
        <SectionHeading id={titleId ?? fallbackId} actions={<IconButton icon="icon-[solar--close-square-bold-duotone]" label={closeLabel} onClick={onClose} />}>
          {title}
        </SectionHeading>
        {status != null && status !== false && (
          <p
            id={statusId}
            role={statusLive ? "status" : undefined}
            aria-live={statusLive ? "polite" : undefined}
            className={`-mt-2 ${type.body} ${statusColorClassName ?? text.muted}`}
          >
            {status}
          </p>
        )}
        {description != null && description !== false && (
          <p id={descriptionId} className={cx(status == null || status === false ? "-mt-2" : "mt-1", type.body, text.muted)}>
            {description}
          </p>
        )}
      </div>
    </div>
  );
};
