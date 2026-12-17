/**
 * Approved SearchResultCard (2026-12-16, owner: "looks fine"): one hit on the Search page.
 * Cover, title, issue number and year, the publisher logo alone, a kind Badge, source logos alone (one per merged source),
 * a status Pill (In library / Wanted), a "Possible match" Badge and one action: "Mark wanted" (primary; a series adds
 * "All issues, including new ones"), or for a wanted hit the ghost "Remove from wanted"
 * (only when `onUnmarkWanted` is given: core has no unmark action yet). Owned: nothing clickable.
 * Loading is a Skeleton card; `marking` puts the Button's Spinner on it. No data fetching: the page passes the hit's fields and the handlers.
 */
import React from "react";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Pill } from "./Pill";
import { PublisherLogo } from "./PublisherLogo";
import { Skeleton } from "./Spinner";
import { SourceMark } from "./SourceMark";
import type { SourceMarkKey } from "./SourceMark";
import { cx } from "./cx";
import { surface } from "../foundations";

export type SearchHitKind = "issue" | "trade" | "series";

export interface SearchResultCardProps {
  kind: SearchHitKind;
  title: string;
  /** Issue number, e.g. "12" (shown as "#12"). */
  issueNumber?: string | null;
  year?: number | null;
  publisher?: string | null;
  /** Every source this hit came from (more than one when merged). */
  sources: SourceMarkKey[];
  /** Cover URL; without one the card shows a quiet placeholder glyph. */
  image?: string | null;
  /** SearchHit.possibleMatch (["<source>:<id>"]); a non-empty list shows the "Possible match" Badge. */
  possibleMatch?: string[] | null;
  owned?: boolean;
  wanted?: boolean;
  /** The mark-wanted call is in flight: the Button shows its Spinner. */
  marking?: boolean;
  /** Render the Skeleton card instead. */
  loading?: boolean;
  onMarkWanted?: () => void;
  /** Shows "Remove from wanted" on a wanted hit; without it the wanted card has no action. */
  onUnmarkWanted?: () => void;
}

/** Kind badge label and glyph (also used by the Wanted page). */
export const KIND = {
  issue: { label: "Issue", icon: "icon-[solar--book-bold-duotone]" },
  trade: { label: "Trade", icon: "icon-[solar--notebook-bold-duotone]" },
  series: { label: "Series", icon: "icon-[solar--library-bold-duotone]" },
} as const;

const shell = cx("flex h-full w-full flex-col overflow-hidden rounded-lg border border-slate-200 dark:border-slate-500", surface.row);

export const SearchResultCard = ({
  kind, title, issueNumber, year, publisher, sources, image, possibleMatch, owned = false, wanted = false,
  marking = false, loading = false, onMarkWanted, onUnmarkWanted,
}: SearchResultCardProps) => {
  if (loading) {
    return (
      <div className={shell} aria-busy="true" aria-label="Loading result">
        <Skeleton className="aspect-[2/3] w-full rounded-none" />
        <div className="flex flex-col gap-2 p-3">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-8 w-full rounded-lg" />
        </div>
      </div>
    );
  }
  const meta = [issueNumber ? `#${issueNumber}` : null, year ? String(year) : null].filter(Boolean).join(" · ");
  return (
    <article className={shell}>
      <div className="flex aspect-[2/3] w-full items-center justify-center bg-slate-100 dark:bg-slate-700">
        {image ? (
          <img src={image} alt={`Cover of ${title}`} className="h-full w-full object-cover" />
        ) : (
          <i role="img" aria-label="No cover" className="icon-[solar--gallery-bold-duotone] h-10 w-10 text-slate-500 dark:text-slate-300" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="break-words text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
        {meta && <p className="text-xs text-slate-600 dark:text-slate-300">{meta}</p>}
        <div className="flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1">
          {publisher && <PublisherLogo name={publisher} size="sm" />}
          <span className="flex items-center gap-2">
            {sources.map((s) => (
              <SourceMark key={s} source={s} size="sm" />
            ))}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge icon={KIND[kind].icon} size="sm">{KIND[kind].label}</Badge>
          {possibleMatch && possibleMatch.length > 0 && <Badge icon="icon-[solar--question-circle-bold-duotone]" tone="warning" size="sm">Possible match</Badge>}
          {owned && <Pill tone="success">In library</Pill>}
          {!owned && wanted && <Pill tone="info">Wanted</Pill>}
        </div>
        <div className="mt-auto flex flex-col gap-1 pt-1">
          {!owned && !wanted && (
            <>
              <Button variant="primary" size="sm" icon="icon-[solar--bookmark-bold-duotone]" loading={marking} onClick={onMarkWanted}>Mark wanted</Button>
              {kind === "series" && <p className="text-xs text-slate-600 dark:text-slate-300">All issues, including new ones</p>}
            </>
          )}
          {!owned && wanted && onUnmarkWanted && (
            <Button variant="ghost" size="sm" loading={marking} onClick={onUnmarkWanted}>Remove from wanted</Button>
          )}
        </div>
      </div>
    </article>
  );
};
