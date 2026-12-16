/**
 * @fileoverview MatchDrawer layout
 *
 * The one layout of the ComicDetail match drawer (ComicVine, Metron, GCD), inside the react-sliding-pane whose own header is
 * hidden (`hideHeader`):
 * - the approved `OverlayHeader`: eyebrow "Match metadata", title = the source's logo (`SourceMark`) + "{source} · {comic}",
 *   Close (IconButton named "Close") at the far right of the title row;
 * - a scrolling body whose search form is pinned (`sticky top-0`) above the results.
 * No `OverlayFooter`: the panel has no panel-level action (Apply is on each result card).
 * The pane (react-modal `role="dialog"`) is named by the visible title: `aria-labelledby` is set on it to the title id.
 *
 * @module components/ComicDetail/MatchPanel/MatchDrawer
 */

import React, { ReactNode, useEffect, useId, useRef } from "react";
import { OverlayHeader, SourceMark } from "../../../ui/primitives";
import { surface } from "../../../ui/foundations";
import type { MetadataSource } from "./types";
import { getSourceConfig } from "./hooks";

/** "Batman #12" from the inferred issue (name and number); undefined when there is no name. */
export const comicLabel = (issue?: { name?: string | null; number?: string | number | null } | null): string | undefined => {
  const name = issue?.name?.trim();
  if (!name) return undefined;
  return issue?.number != null && String(issue.number).trim() !== "" ? `${name} #${issue.number}` : name;
};

/** The drawer title text: "ComicVine · Batman #12", or the source's name alone when the comic has no inferred name. */
export const matchDrawerTitle = (source: MetadataSource, comicName?: string): string => {
  const { displayName } = getSourceConfig(source);
  return comicName ? `${displayName} · ${comicName}` : displayName;
};

export interface MatchDrawerProps {
  source: MetadataSource;
  /** The comic being matched, e.g. "Batman #12" (see `comicLabel`). */
  comicName?: string;
  onClose: () => void;
  /** The pinned search form. */
  search: ReactNode;
  /** The results (MatchPanel). */
  children: ReactNode;
}

export const MatchDrawer: React.FC<MatchDrawerProps> = ({ source, comicName, onClose, search, children }) => {
  const titleId = useId();
  const eyebrowId = useId();
  const root = useRef<HTMLDivElement>(null);

  // react-sliding-pane does not forward aria props to its react-modal dialog: point the dialog's aria-labelledby at the visible
  // title (it takes precedence over the library's generic aria-label) and its aria-describedby at the eyebrow.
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
    <div ref={root} className="flex h-full min-h-0 flex-col" data-match-drawer={source}>
      <OverlayHeader
        titleId={titleId}
        eyebrowId={eyebrowId}
        eyebrow="Match metadata"
        title={
          <span className="inline-flex items-center gap-2">
            {/* decorative here: the visible title already names the source */}
            <span aria-hidden="true" className="inline-flex">
              <SourceMark source={source} size="md" />
            </span>
            <span>{matchDrawerTitle(source, comicName)}</span>
          </span>
        }
        onClose={onClose}
      />
      <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-4">
        <div className={`sticky top-0 z-10 -mx-6 px-6 pt-4 pb-3 ${surface.page}`}>{search}</div>
        {children}
      </div>
    </div>
  );
};

export default MatchDrawer;
