/**
 * Monochrome publisher logo resolved from a free-form publisher name.
 *
 * The logo is a standalone SVG (`assets/publishers/<id>.svg`, fill `currentColor`) drawn through a CSS mask, so it
 * takes the surrounding text colour in light and dark. No Iconify class is involved. When no logo is known the
 * publisher name is rendered as text; an unknown publisher renders the raw name.
 *
 * Layout: fixed height (16/20/24px), width from the mark's aspect ratio, capped at `max-w-24` so a wide wordmark cannot
 * blow out a card (the mask uses `contain`, so a capped mark shrinks instead of being cropped). The name stays available as
 * the accessible name and the `title` tooltip. Don't render it for a search or filter input value or inside a form field.
 *
 * `plate` puts the mark on a rounded filled tile (tile = current text colour, mark = the inverse). Marks with lettering
 * cut out of a solid block (`knockout` in the map) then show the tile colour through the cut-outs instead of the page.
 */
import React from "react";
import { resolvePublisher } from "./publishers/publisherMap";
import { publisherLogoUrls } from "./publishers/logoUrls";

export type PublisherLogoSize = "sm" | "md" | "lg";
const HEIGHT: Record<PublisherLogoSize, number> = { sm: 16, md: 20, lg: 24 };

export interface PublisherLogoProps {
  /** Any publisher name as found in metadata ("DC Comics", "IDW Publishing", "BOOM! Studios"). */
  name: string;
  size?: PublisherLogoSize;
  /** Hide from assistive tech when the publisher name is already written next to the logo. */
  decorative?: boolean;
  /** Draw the mark inverted on a rounded tile, for marks with knocked-out lettering. Ignored when there is no logo. */
  plate?: boolean;
  className?: string;
}

export const PublisherLogo = ({ name, size = "md", decorative = false, plate = false, className = "" }: PublisherLogoProps) => {
  const entry = resolvePublisher(name);
  const height = HEIGHT[size];
  const label = entry?.name ?? name;
  const url = entry?.logo ? publisherLogoUrls[entry.id] : undefined;

  if (!entry || !url) {
    return (
      <span
        title={decorative ? undefined : label}
        className={`inline-block max-w-24 truncate align-middle text-sm font-semibold leading-none ${className}`}
        data-publisher={entry?.id}
        aria-hidden={decorative ? true : undefined}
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
  if (plate) {
    return (
      <span
        role={decorative ? undefined : "img"}
        aria-label={decorative ? undefined : label}
        aria-hidden={decorative ? true : undefined}
        title={decorative ? undefined : label}
        data-publisher={entry.id}
        data-plate="true"
        className={`inline-flex max-w-24 items-center justify-center rounded-md bg-current p-1.5 align-middle ${className}`}
      >
        <span aria-hidden="true" className="block bg-white dark:bg-slate-900" style={{ height, width, ...maskStyle }} />
      </span>
    );
  }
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
