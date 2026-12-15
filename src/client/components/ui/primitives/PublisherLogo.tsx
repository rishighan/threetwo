/**
 * Monochrome publisher logo resolved from a free-form publisher name.
 *
 * The logo is a standalone SVG (`assets/publishers/<id>.svg`, fill `currentColor`) drawn through a CSS mask, so it
 * takes the surrounding text colour in light and dark. No Iconify class is involved. When no logo is known the
 * publisher name is rendered as text; an unknown publisher renders the raw name.
 *
 * Layout: fixed height (16/20/24px), width from the mark's aspect ratio, capped at `max-w-24` so a wide wordmark cannot
 * blow out a card (the mask uses `contain`, so a capped mark shrinks instead of being cropped). The name stays available as
 * the accessible name and the `title` tooltip. The `className` replaces the default colour. Don't render it for a search or filter input value or inside a form field.
 *
 * Colour: defaults to `text-slate-900 dark:text-slate-100`; a site overrides it via `className` only when its surface demands it (for
 * example `dark:text-white` on the slate-500 comic cards). There is never a background behind the mark: lettering cut out of a solid
 * block shows the surface behind it.
 */
import React from "react";
import { resolvePublisher } from "./publishers/publisherMap";
import { publisherLogoUrls } from "./publishers/logoUrls";

export type PublisherLogoSize = "sm" | "md" | "lg";
/** Default colour; pass `className` with a `text-*` pair to override it for a surface that needs it. */
const DEFAULT_COLOUR = "text-slate-900 dark:text-slate-100";
const HEIGHT: Record<PublisherLogoSize, number> = { sm: 16, md: 20, lg: 24 };

export interface PublisherLogoProps {
  /** Any publisher name as found in metadata ("DC Comics", "IDW Publishing", "BOOM! Studios"). */
  name: string;
  size?: PublisherLogoSize;
  /** Only when the name is written elsewhere next to it (not the house pattern: the logo stands alone): hide from assistive tech, and render nothing when there is no logo. */
  decorative?: boolean;
  className?: string;
}

export const PublisherLogo = ({ name, size = "md", decorative = false, className = DEFAULT_COLOUR }: PublisherLogoProps) => {
  const entry = resolvePublisher(name);
  const height = HEIGHT[size];
  const label = entry?.name ?? name;
  const url = entry?.logo ? publisherLogoUrls[entry.id] : undefined;

  if (!entry || !url) {
    // Decorative means the name is already written next to it, so there is nothing to add without a logo.
    if (decorative) return null;
    return (
      <span
        title={label}
        className={`inline-block max-w-24 truncate align-middle text-sm font-semibold leading-none ${className}`}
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
      className={`inline-block max-w-24 shrink-0 bg-current align-middle ${className}`}
      style={{ height, width, ...maskStyle }}
    />
  );
};
