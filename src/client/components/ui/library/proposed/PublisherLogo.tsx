/**
 * PROPOSED (not approved). Monochrome publisher logo resolved from a free-form publisher name.
 *
 * The logo is a standalone SVG (`assets/publishers/<id>.svg`, fill `currentColor`) drawn through a CSS mask, so it
 * takes the surrounding text colour in light and dark. No Iconify class is involved. When no logo is known the
 * publisher name is rendered as text; an unknown publisher renders the raw name.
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
  className?: string;
}

export const PublisherLogo = ({ name, size = "md", decorative = false, className = "" }: PublisherLogoProps) => {
  const entry = resolvePublisher(name);
  const height = HEIGHT[size];
  const label = entry?.name ?? name;
  const url = entry?.logo ? publisherLogoUrls[entry.id] : undefined;

  if (!entry || !url) {
    return (
      <span
        className={`inline-block text-sm font-semibold leading-none ${className}`}
        data-publisher={entry?.id}
        aria-hidden={decorative ? true : undefined}
      >
        {label}
      </span>
    );
  }
  return (
    <span
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
      data-publisher={entry.id}
      className={`inline-block bg-current align-middle ${className}`}
      style={{
        height,
        width: Math.round(height * (entry.logo?.aspect ?? 1)),
        WebkitMask: `url("${url}") center / contain no-repeat`,
        mask: `url("${url}") center / contain no-repeat`,
      }}
    />
  );
};
