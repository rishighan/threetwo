/**
 * @fileoverview MatchDrawer layout
 *
 * The one layout of the ComicDetail match drawer (ComicVine, Metron, GCD), inside the react-sliding-pane whose own header is
 * hidden (`hideHeader`):
 * - the approved `OverlayHeader`: eyebrow = the sentence "Match metadata on" + the source's logo (`SourceMark` xs, 16px, inline and centred on the
 *   eyebrow's text-xs line, in the eyebrow's muted colour; its `aria-label` is the source name, so the eyebrow reads "Match metadata on ComicVine"),
 *   title = the issue's title (normal case, text-xl semibold, wraps when long; only the eyebrow is uppercase), Close (IconButton named "Close") at the far right of the title row;
 * - a scrolling body whose search form is pinned (`sticky top-0`) above the results.
 * No `OverlayFooter`: the panel has no panel-level action (Apply is on each result card).
 * The pane (react-modal `role="dialog"`) is named by the visible title (the issue): `aria-labelledby` is the title id; `aria-describedby` is the eyebrow ("Match metadata on ComicVine").
 *
 * @module components/ComicDetail/MatchPanel/MatchDrawer
 */

import React, { ReactNode, useEffect, useId, useRef } from "react";
import { OverlayHeader, SourceMark } from "../../../ui/primitives";
import { surface } from "../../../ui/foundations";
import type { MetadataSource } from "./types";

/** "Batman #12" from the inferred issue (name and number); undefined when there is no name. */
export const comicLabel = (issue?: { name?: string | null; number?: string | number | null } | null): string | undefined => {
  const name = issue?.name?.trim();
  if (!name) return undefined;
  return issue?.number != null && String(issue.number).trim() !== "" ? `${name} #${issue.number}` : name;
};

/** Title shown when the comic has neither an inferred issue title nor a file name. */
export const UNTITLED_ISSUE = "Untitled issue";

/** The drawer title: the inferred issue ("Batman #12"), else the file name, else "Untitled issue". */
export const drawerTitle = (
  issue?: { name?: string | null; number?: string | number | null } | null,
  fileName?: string | null,
): string => comicLabel(issue) ?? (fileName?.trim() || UNTITLED_ISSUE);

export interface MatchDrawerProps {
  source: MetadataSource;
  /** The issue's title, e.g. "Batman #12" (see `drawerTitle`). Empty or missing shows "Untitled issue". */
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
  // title, the issue (it takes precedence over the library's generic aria-label), and its aria-describedby at the eyebrow.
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
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <span>Match metadata on</span>
            {/* the logo names the source (aria-label), so the eyebrow reads "Match metadata on ComicVine" to a screen reader */}
            <SourceMark source={source} size="xs" colorClassName="text-slate-500 dark:text-slate-400" />
          </span>
        }
        title={comicName?.trim() || UNTITLED_ISSUE}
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
