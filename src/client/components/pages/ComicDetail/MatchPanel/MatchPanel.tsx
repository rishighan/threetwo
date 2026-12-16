/**
 * @fileoverview MatchPanel Component
 *
 * Unified shell component for displaying match results from any metadata source.
 * Handles loading, error, and empty states (one wording for every source, `matchStateText`), then renders MatchResultCards.
 * Integrates with the Zustand store for socket-based scraping status updates.
 *
 * @module components/ComicDetail/MatchPanel/MatchPanel
 */

import { Alert, SectionHeading, Spinner } from "../../../ui/primitives";
import { text, type } from "../../../ui/foundations";
import React, { useEffect, useId } from "react";
import { isEmpty } from "lodash";
import { useShallow } from "zustand/react/shallow";
import type { MatchPanelProps } from "./types";
import { useMatchSource } from "./hooks";
import { MatchResultCard } from "./MatchResultCard";
import { useStore } from "../../../../store";

// ─────────────────────────────────────────────────────────────────────────────
// State Components
// ─────────────────────────────────────────────────────────────────────────────
//
// One wording style for every source (ComicVine, Metron, GCD), see `matchStateText`:
//   loading  "Searching ComicVine…" (or the live scraping status from the socket)
//   error    Alert danger, title "Couldn't search ComicVine", the message as body
//   empty    "No matches found on ComicVine." + a hint to use the manual search
//   results  "3 matches" (the drawer title already names the source) + MatchResultCards

/** The state wording, the same sentence shapes for every source. */
export const matchStateText = (displayName: string) => ({
  loading: `Searching ${displayName}…`,
  errorTitle: `Couldn't search ${displayName}`,
  empty: `No matches found on ${displayName}.`,
  emptyHint: "Try the manual search above with a different name, issue number or year.",
  results: (n: number) => `${n} ${n === 1 ? "match" : "matches"}`,
});

/**
 * Loading: the approved Spinner (it is the `role="status"` and carries the text as its label) beside one muted line.
 * Shows the socket's scraping status when there is one.
 */
const LoadingState: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex items-center gap-3 py-6" data-match-state="loading">
    <Spinner size="md" label={label} />
    <span aria-hidden="true" className={`${type.body} ${text.muted}`}>
      {label}
    </span>
  </div>
);

/** Error: the approved Alert (danger). No Retry: the panels have no retry; the manual search above searches again. */
const ErrorState: React.FC<{ title: string; error: string }> = ({ title, error }) => (
  <Alert tone="danger" title={title} className="mt-2" data-testid="match-error">
    {error}
  </Alert>
);

/** Empty: quiet text and a hint (not an alert: finding nothing is not an error). */
const EmptyState: React.FC<{ message: string; hint: string }> = ({ message, hint }) => (
  <div className="py-6" data-match-state="empty">
    <p className={`${type.body} font-medium ${text.secondary}`}>{message}</p>
    <p className={`mt-1 ${type.body} ${text.muted}`}>{hint}</p>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Unified panel for displaying metadata matches from any source.
 * 
 * This component serves as the primary container for match results.
 * It handles all states (loading, error, empty, populated) and renders
 * a list of MatchResultCard components for each match.
 * 
 * @param props - Component props
 * @param props.source - Metadata source identifier
 * @param props.matches - Array of normalized match results
 * @param props.comicObjectId - ID of the comic to apply matches to
 * @param props.queryClient - React Query client for cache invalidation
 * @param props.onMatchApplied - Callback fired after successful apply
 * @param props.isLoading - Whether search is in progress
 * @param props.error - Error message if search failed
 * 
 * @example
 * ```tsx
 * import { MatchPanel } from "./MatchPanel";
 * import { normalizeGCDMatches } from "./adapters";
 * 
 * <MatchPanel
 *   source="gcd"
 *   matches={normalizeGCDMatches(gcdResults)}
 *   comicObjectId={comic._id}
 *   queryClient={queryClient}
 *   onMatchApplied={() => {
 *     closePanel();
 *     setActiveTab(0);
 *   }}
 *   isLoading={isSearching}
 *   error={searchError}
 * />
 * ```
 */
export const MatchPanel: React.FC<MatchPanelProps> = ({
  source,
  matches,
  comicObjectId,
  queryClient,
  onMatchApplied,
  isLoading = false,
  error = null,
}) => {
  const config = useMatchSource(source);
  const headingId = useId();

  // Subscribe to source-specific scraping status from Zustand store
  const { scrapingStatus, getSocket } = useStore(
    useShallow((state) => ({
      scrapingStatus:
        source === "comicvine" ? state.comicvine.scrapingStatus :
        source === "metron" ? state.metron.scrapingStatus :
        source === "gcd" ? state.gcd.scrapingStatus :
        "",
      getSocket: state.getSocket,
    }))
  );

  // Initialize socket connection when panel mounts to receive scraping status events
  useEffect(() => {
    // This ensures the socket is connected and listening for status events
    getSocket();
  }, [getSocket]);
  
  const words = matchStateText(config.displayName);

  // Loading: the hook's own flag, or (results not in yet) a live scraping status from the socket.
  if (isLoading || (isEmpty(matches) && !error && scrapingStatus)) {
    return <LoadingState label={scrapingStatus || words.loading} />;
  }

  if (error) {
    return <ErrorState title={words.errorTitle} error={error} />;
  }

  if (isEmpty(matches)) {
    return <EmptyState message={words.empty} hint={words.emptyHint} />;
  }

  // Results (scraping status hidden once results arrive), best match first.
  return (
    <section aria-labelledby={headingId} className="pt-2" data-match-state="results">
      <SectionHeading id={headingId} level={3} size="sm" rule>
        {words.results(matches.length)}
      </SectionHeading>

      {matches.map((match, idx) => (
        <MatchResultCard
          key={match.id}
          match={match}
          isBestMatch={idx === 0}
          comicObjectId={comicObjectId}
          queryClient={queryClient}
          onMatchApplied={onMatchApplied}
        />
      ))}
    </section>
  );
};

export default MatchPanel;
