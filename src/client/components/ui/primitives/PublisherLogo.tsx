/**
 * Monochrome publisher logo resolved from a free-form publisher name.
 *
 * The logo is a standalone SVG (`assets/publishers/<id>.svg`, fill `currentColor`) drawn through a CSS mask, so it
 * takes the surrounding text colour in light and dark. No Iconify class is involved. When no logo is known the
 * publisher name is rendered as text; an unknown publisher renders the raw name.
 *
 * Layout: fixed height (20/24/28px), width from the mark's aspect ratio, capped at `max-w-28` so a wide wordmark cannot
 * blow out a card (the mask uses `contain`, so a capped mark shrinks instead of being cropped). The name stays available as
 * the accessible name and the `title` tooltip. `className` is layout only (margin, alignment). Don't render it for a search or filter input value or inside a form field.
 *
 * Narrow marks: a mark whose map entry has `minHeight` (Image: tall, narrow, small lettering) is drawn at least that many px high
 * at every size, so it stays readable instead of falling back to its name.
 *
 * Too small to read: a mark whose map entry has `minSize` (checked on the real-size contact sheet) renders as its plain name
 * below that size, never as an illegible blob. The text fallback inherits the surrounding font size and weight, wraps
 * instead of truncating, and has no width cap.
 *
 * Colour: defaults to `text-slate-900 dark:text-slate-100`. A site whose surface needs another colour passes `colorClassName`,
 * which REPLACES the default pair (for example `text-slate-900` on the `bg-card-wanted` card, which is the same pale yellow in both
 * themes, or `text-slate-900 dark:text-white` on the slate-200 / slate-500 comic card). There is never a background behind the mark:
 * lettering cut out of a solid block shows the surface behind it.
 */
import React from "react";
import { cx } from "./cx";
import { resolvePublisher } from "./publishers/publisherMap";
import { publisherLogoUrls } from "./publishers/logoUrls";

export type PublisherLogoSize = "sm" | "md" | "lg";
/** Default colour; `colorClassName` replaces it for a surface that needs another. */
const DEFAULT_COLOUR = "text-slate-900 dark:text-slate-100";
const HEIGHT: Record<PublisherLogoSize, number> = { sm: 20, md: 24, lg: 28 };
const RANK: Record<PublisherLogoSize, number> = { sm: 0, md: 1, lg: 2 };

export interface PublisherLogoProps {
  /** Any publisher name as found in metadata ("DC Comics", "IDW Publishing", "BOOM! Studios"). */
  name: string;
  size?: PublisherLogoSize;
  /** Only when the name is written elsewhere next to it (not the house pattern: the logo stands alone): hide from assistive tech, and render nothing when there is no logo. */
  decorative?: boolean;
  /** Layout-only classes (margin, alignment). Never replaces the colour. */
  className?: string;
  /** Replaces the default colour classes (not merged). Use only when the real surface demands it. */
  colorClassName?: string;
}

export const PublisherLogo = ({ name, size = "md", decorative = false, className, colorClassName = DEFAULT_COLOUR }: PublisherLogoProps) => {
  const entry = resolvePublisher(name);
  const height = Math.max(HEIGHT[size], entry?.logo?.minHeight ?? 0);
  const label = entry?.name ?? name;
  const url = entry?.logo ? publisherLogoUrls[entry.id] : undefined;
  // A logo too small to read renders as its name.
  const tooSmall = !!entry?.logo?.minSize && RANK[size] < RANK[entry.logo.minSize];
  const colour = cx(colorClassName, className);

  if (!entry || !url || tooSmall) {
    // Decorative means the name is already written next to it, so there is nothing to add without a logo.
    if (decorative) return null;
    return (
      <span
        title={label}
        className={cx("inline-block break-words align-middle leading-snug", colour)}
        data-publisher={entry?.id}
      >
        {label}
      </span>
    );
  }
  const maskStyle = {
    WebkitMask: `url("${url}") center / contain no-repeat`,
    mask: `url("${url}") center / contain no-repeat`,
  };
  const width = Math.round(height * (entry.logo?.aspect ?? 1));
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
      title={decorative ? undefined : label}
      data-publisher={entry.id}
      className={cx("inline-block max-w-28 shrink-0 bg-current align-middle", colour)}
      style={{ height, width, ...maskStyle }}
    />
  );
};
