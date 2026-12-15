/**
 * @fileoverview MatchResultCard Component
 * 
 * Renders a single match result card for any metadata source.
 * Displays issue details, series information, match score, and an Apply button.
 * Conditionally renders extended fields (ISBN, page count) when available.
 * 
 * @module components/ComicDetail/MatchPanel/MatchResultCard
 */

import { Badge, Button, Icon, PublisherLogo } from "../../../ui/primitives";
import React from "react";
import { convert } from "html-to-text";
import ellipsize from "ellipsize";
import noImage from "../../../../assets/img/noimage.svg";
import type { MatchResultCardProps } from "./types";
import { useApplyMatch, useMatchSource } from "./hooks";
import { useGetComicByIdQuery } from "../../../../graphql/generated";

// ─────────────────────────────────────────────────────────────────────────────
// Helper Components
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Handles broken image errors by replacing with a placeholder.
 */
const handleBrokenImage = (e: React.SyntheticEvent<HTMLImageElement>) => {
  e.currentTarget.src = noImage;
};

/**
 * Score badge with green accent.
 */
const ScoreBadge: React.FC<{ score: number }> = ({ score }) => (
  <Badge tone="success" icon="icon-[solar--course-up-bold-duotone]" className="h-fit w-fit">{score}</Badge>
);

/**
 * Cover image component with placeholder support for sources without images (GCD).
 */
const CoverImage: React.FC<{
  url?: string;
  alt: string;
}> = ({ url, alt }) => {
  if (!url) {
    // Placeholder for sources without cover images (GCD)
    return (
      <div className="w-24 h-36 bg-slate-200 dark:bg-slate-600 rounded-md flex items-center justify-center">
        <Icon icon="icon-[solar--gallery-wide-bold-duotone]" size="lg" className="text-slate-400" />
      </div>
    );
  }
  
  return (
    <img
      className="rounded-md w-24"
      src={url}
      alt={alt}
      onError={handleBrokenImage}
    />
  );
};

/**
 * Series image component with placeholder support.
 */
const SeriesImage: React.FC<{
  url?: string;
  alt: string;
}> = ({ url, alt }) => {
  if (!url) {
    return (
      <div className="w-12 h-16 bg-slate-200 dark:bg-slate-600 rounded-md flex items-center justify-center">
        <Icon icon="icon-[solar--book-2-bold-duotone]" size="lg" className="text-slate-400" />
      </div>
    );
  }
  
  return (
    <img
      src={url}
      className="rounded-md w-12"
      alt={alt}
      onError={handleBrokenImage}
    />
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Renders a single match result card.
 * 
 * Displays normalized match data from any source (ComicVine, GCD, Metron).
 * The card adapts its display based on available data:
 * - Shows cover image if available, otherwise a placeholder icon
 * - Renders extended badges (ISBN, page count) only when present
 * - Highlights the best match (first in list) with green background
 * 
 * @param props - Component props
 * @param props.match - Normalized match data to display
 * @param props.isBestMatch - Whether this is the top match (affects styling)
 * @param props.comicObjectId - ID of the comic to apply the match to
 * @param props.queryClient - React Query client for cache invalidation
 * @param props.onMatchApplied - Callback fired after successful apply
 * 
 * @example
 * ```tsx
 * <MatchResultCard
 *   match={normalizedMatch}
 *   isBestMatch={index === 0}
 *   comicObjectId="abc123"
 *   queryClient={queryClient}
 *   onMatchApplied={() => closePanel()}
 * />
 * ```
 */
export const MatchResultCard: React.FC<MatchResultCardProps> = ({
  match,
  isBestMatch,
  comicObjectId,
  queryClient,
  onMatchApplied,
}) => {
  const config = useMatchSource(match.source);
  const { applyMatch, isPending } = useApplyMatch(match.source);
  
  // Parse HTML description if present
  let issueDescription = "";
  if (match.issue.description) {
    issueDescription = convert(match.issue.description, {
      baseElements: { selectors: ["p"] },
    });
  }
  
  /**
   * Handles the Apply Match button click.
   * Applies the match, invalidates the cache, waits for refetch, and calls the callback.
   */
  const handleApply = async () => {
    try {
      await applyMatch(match, comicObjectId);

      // Invalidate and refetch the comic data - wait for completion
      await queryClient.invalidateQueries({
        queryKey: useGetComicByIdQuery.getKey({ id: comicObjectId }),
      });

      // Force a refetch to ensure we have fresh data before proceeding
      await queryClient.refetchQueries({
        queryKey: useGetComicByIdQuery.getKey({ id: comicObjectId }),
      });

      // Notify parent to close panel and switch tabs
      onMatchApplied();
    } catch (error) {
      console.error(`Error applying ${config.displayName} match:`, error);
    }
  };
  
  const bgClass = isBestMatch
    ? "bg-green-100 dark:bg-green-900"
    : "bg-white dark:bg-slate-800";
  
  return (
    <div className={`${bgClass} my-5 p-4 rounded-lg`}>
      {/* Issue row: cover + details */}
      <div className="flex flex-row gap-4">
        {/* Cover image */}
        <div className="min-w-fit">
          <CoverImage
            url={match.issue.coverImageUrl}
            alt={`${match.series.name} #${match.issue.number}`}
          />
        </div>
        
        <div className="flex-1">
          {/* Title and score row */}
          <div className="flex flex-row mb-1 justify-between">
            <p className="font-medium dark:text-slate-100">
              {match.issue.title || match.series.name}
            </p>
            <ScoreBadge score={match.score} />
          </div>
          
          {/* Core badges: issue number, cover date */}
          <span className="flex flex-row gap-2 mb-2 flex-wrap">
            {match.issue.number != null && match.issue.number !== "" && (
              <Badge icon="icon-[solar--hashtag-bold-duotone]" glyph="sm">{match.issue.number}</Badge>
            )}
            
            {match.issue.coverDate && (
              <Badge icon="icon-[solar--calendar-mark-bold-duotone]">
                {match.issue.coverDate}
              </Badge>
            )}
          </span>
          
          {/* Extended badges (GCD-specific fields) */}
          {match.extended && (
            <span className="flex flex-row gap-2 mb-2 flex-wrap">
              {match.extended.pageCount && (
                <Badge icon="icon-[solar--documents-minimalistic-bold-duotone]">
                  {match.extended.pageCount} pages
                </Badge>
              )}
              
              {match.extended.isbn && (
                <Badge icon="icon-[solar--qr-code-bold-duotone]">
                  ISBN: {match.extended.isbn}
                </Badge>
              )}
              
              {match.extended.barcode && (
                <Badge icon="icon-[solar--qr-code-bold-duotone]">
                  {match.extended.barcode}
                </Badge>
              )}
              
              {match.extended.price && (
                <Badge icon="icon-[solar--tag-price-bold-duotone]">
                  {match.extended.price}
                </Badge>
              )}
              
              {match.extended.variantName && (
                <Badge icon="icon-[solar--star-bold-duotone]">
                  {match.extended.variantName}
                </Badge>
              )}
            </span>
          )}
          
          {/* Issue description */}
          {issueDescription && (
            <div className="text-sm text-theme-light-heading dark:text-theme-dark-heading">
              {ellipsize(issueDescription, 300)}
            </div>
          )}
        </div>
      </div>
      
      {/* Series information row */}
      <div className="flex flex-row gap-3 my-4 ml-10">
        <div className="min-w-fit">
          <SeriesImage
            url={match.series.coverImageUrl}
            alt={match.series.name}
          />
        </div>
        
        <div className="flex-1">
          <span className="font-medium dark:text-slate-100">
            {match.series.name}
          </span>
          {match.series.sortName && match.series.sortName !== match.series.name && (
            <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">
              ({match.series.sortName})
            </span>
          )}
          
          <div className="text-sm text-slate-600 dark:text-slate-400">
            {match.series.yearBegan && (
              <p>
                Year: {match.series.yearBegan}
                {match.series.yearEnded && ` - ${match.series.yearEnded}`}
              </p>
            )}
            {match.series.issueCount && (
              <p>Total Issues: {match.series.issueCount}</p>
            )}
            {match.series.publisher && (
              <p>
                Published by <PublisherLogo name={match.series.publisher.name} size="sm" />
              </p>
            )}
          </div>
        </div>
      </div>
      
      {/* Apply Match button */}
      <div className="flex justify-end">
        <Button
          type="button"
          variant="primary"
          icon="icon-[solar--magic-stick-3-bold-duotone]"
          onClick={handleApply}
          loading={isPending}
        >
          {isPending ? "Applying..." : "Apply Match"}
        </Button>
      </div>
    </div>
  );
};

export default MatchResultCard;
