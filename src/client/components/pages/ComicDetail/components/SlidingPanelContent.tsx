/**
 * @fileoverview Sliding Panel Content Components
 * 
 * Provides pre-configured panel contents for the comic detail sliding panels.
 * Uses the unified MatchPanel system for all metadata sources.
 * 
 * @module components/ComicDetail/SlidingPanelContent
 */

import React from "react";
import { EditMetadataPanel } from "./EditMetadataPanel";
import type { RawFileDetails, InferredMetadata } from "../../../../graphql/generated";

// Import unified match panel system
import {
  MatchPanel,
  CollapsibleSearchForm,
  normalizeComicVineMatches,
  normalizeGCDMatches,
  normalizeMetronMatches,
  type SearchFormValues,
} from "../MatchPanel";

// Import raw types for adapters
import type { RawComicVineMatch } from "../MatchPanel/adapters/comicvineAdapter";
import type { ScoredGCDMatch } from "../../../../graphql/gcd.types";
import type { MetronMatch } from "../../../../types";
import { MatchDrawer, drawerTitle } from "../MatchPanel/MatchDrawer";
import { SlidingPaneFrame } from "../../../ui/layout/SlidingPaneFrame";

// ─────────────────────────────────────────────────────────────────────────────
// ComicVine Panel
// ─────────────────────────────────────────────────────────────────────────────

interface CVMatchesPanelProps {
  rawFileDetails?: RawFileDetails;
  inferredMetadata: InferredMetadata;
  /** ComicVine matches from API - uses any[] for backward compatibility */
  comicVineMatches: any[];
  comicObjectId: string;
  queryClient: any;
  onMatchApplied: () => void;
  onManualSearch: (formValues: SearchFormValues) => void;
  /** Closes the drawer (the header\'s Close). */
  onClose: () => void;
  isLoading?: boolean;
  error?: string | null;
}

/**
 * Sliding panel content for ComicVine match search.
 *
 * Renders the match drawer: the OverlayHeader (eyebrow "Match metadata on [source logo]", title = the issue), the pinned search form and a list of ComicVine match candidates the user can apply to the comic.
 *
 * @param props.onMatchApplied - Called after the user selects and applies a match,
 *   allowing the parent to close the panel and refresh state.
 */
export const CVMatchesPanel: React.FC<CVMatchesPanelProps> = ({
  rawFileDetails,
  inferredMetadata,
  comicVineMatches,
  comicObjectId,
  queryClient,
  onMatchApplied,
  onManualSearch,
  onClose,
  isLoading,
  error,
}) => (
  <MatchDrawer
    source="comicvine"
    comicName={drawerTitle(inferredMetadata?.issue, rawFileDetails?.name)}
    onClose={onClose}
    search={<CollapsibleSearchForm source="comicvine" onSearch={onManualSearch} />}
  >
    <MatchPanel
      source="comicvine"
      matches={normalizeComicVineMatches(comicVineMatches)}
      comicObjectId={comicObjectId}
      queryClient={queryClient}
      onMatchApplied={onMatchApplied}
      isLoading={isLoading}
      error={error}
    />
  </MatchDrawer>
);

// ─────────────────────────────────────────────────────────────────────────────
// Metron Panel
// ─────────────────────────────────────────────────────────────────────────────

interface MetronMatchesPanelProps {
  rawFileDetails?: RawFileDetails;
  inferredMetadata: InferredMetadata;
  metronMatches: MetronMatch[];
  comicObjectId: string;
  queryClient: any;
  onMatchApplied: () => void;
  onManualSearch: (formValues: SearchFormValues) => void;
  /** Closes the drawer (the header\'s Close). */
  onClose: () => void;
  isLoading?: boolean;
  error?: string | null;
}

/**
 * Sliding panel content for Metron match search.
 *
 * Renders the match drawer: the OverlayHeader (eyebrow "Match metadata on [source logo]", title = the issue), the pinned search form and a list of Metron match candidates the user can apply to the comic.
 *
 * @param props.onMatchApplied - Called after the user selects and applies a match,
 *   allowing the parent to close the panel and refresh state.
 */
export const MetronMatchesPanel: React.FC<MetronMatchesPanelProps> = ({
  rawFileDetails,
  inferredMetadata,
  metronMatches,
  comicObjectId,
  queryClient,
  onMatchApplied,
  onManualSearch,
  onClose,
  isLoading,
  error,
}) => (
  <MatchDrawer
    source="metron"
    comicName={drawerTitle(inferredMetadata?.issue, rawFileDetails?.name)}
    onClose={onClose}
    search={<CollapsibleSearchForm source="metron" onSearch={onManualSearch} />}
  >
    <MatchPanel
      source="metron"
      matches={normalizeMetronMatches(metronMatches)}
      comicObjectId={comicObjectId}
      queryClient={queryClient}
      onMatchApplied={onMatchApplied}
      isLoading={isLoading}
      error={error}
    />
  </MatchDrawer>
);

// ─────────────────────────────────────────────────────────────────────────────
// GCD Panel
// ─────────────────────────────────────────────────────────────────────────────

interface GCDMatchesPanelProps {
  rawFileDetails?: RawFileDetails;
  inferredMetadata: InferredMetadata;
  gcdMatches: ScoredGCDMatch[];
  comicObjectId: string;
  queryClient: any;
  onMatchApplied: () => void;
  onManualSearch: (formValues: SearchFormValues) => void;
  /** Closes the drawer (the header\'s Close). */
  onClose: () => void;
  isLoading?: boolean;
  error?: string | null;
}

/**
 * Sliding panel content for GCD (Grand Comics Database) match search.
 *
 * Renders the match drawer: the OverlayHeader (eyebrow "Match metadata on [source logo]", title = the issue), the pinned search form and a list of GCD match candidates the user can apply to the comic.
 *
 * @param props.onMatchApplied - Called after the user selects and applies a match,
 *   allowing the parent to close the panel and refresh state.
 */
export const GCDMatchesPanel: React.FC<GCDMatchesPanelProps> = ({
  rawFileDetails,
  inferredMetadata,
  gcdMatches,
  comicObjectId,
  queryClient,
  onMatchApplied,
  onManualSearch,
  isLoading,
  error,
  onClose,
}) => (
  <MatchDrawer
    source="gcd"
    comicName={drawerTitle(inferredMetadata?.issue, rawFileDetails?.name)}
    onClose={onClose}
    search={<CollapsibleSearchForm source="gcd" onSearch={onManualSearch} />}
  >
    <MatchPanel
      source="gcd"
      matches={normalizeGCDMatches(gcdMatches)}
      comicObjectId={comicObjectId}
      queryClient={queryClient}
      onMatchApplied={onMatchApplied}
      isLoading={isLoading}
      error={error}
    />
  </MatchDrawer>
);

// ─────────────────────────────────────────────────────────────────────────────
// Edit Metadata Panel
// ─────────────────────────────────────────────────────────────────────────────

type EditMetadataPanelWrapperProps = {
  rawFileDetails?: RawFileDetails;
  inferredMetadata?: { issue?: { name?: string | null; number?: string | number | null } | null } | null;
  onClose: () => void;
};

/**
 * Wrapper for the EditMetadataPanel component: the OverlayHeader (eyebrow = the comic's title, title = "Edit Metadata", Close at the far right).
 * No OverlayFooter: the form has no Save or Cancel action yet (its submit is a no-op), so there is nothing to pin.
 */
export const EditMetadataPanelWrapper: React.FC<EditMetadataPanelWrapperProps> = ({
  rawFileDetails,
  inferredMetadata,
  onClose,
}) => (
  <SlidingPaneFrame
    eyebrow={drawerTitle(inferredMetadata?.issue, rawFileDetails?.name)}
    title="Edit Metadata"
    onClose={onClose}
  >
    <EditMetadataPanel data={rawFileDetails ?? {}} />
  </SlidingPaneFrame>
);
