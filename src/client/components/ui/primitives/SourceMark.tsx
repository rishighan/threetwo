/**
 * How the UI names a metadata source: a source is shown by its logo alone; no logo, document glyph + short word.
 * Shared by the reconciler, the Wanted list and the Match panel (ComicVine). Moved out of the reconciler folder 2026-12-16
 * (owner: "use real logo then" for ComicVine instead of the stand-in `library` glyph).
 *
 * - Providers (ComicVine, Metron, GCD, LoCG): a transparent single-colour mark, no tile, no padding, no background and no visible
 *   name. Like the publisher logos it is a CSS mask over `bg-current` (the SVGs are in `assets/sources`, `fill="currentColor"`), so it
 *   takes the text colour: `text-slate-900 dark:text-slate-100` unless `colorClassName` replaces it. The span is `role="img"` with the
 *   source's full name as `aria-label` and `title` (tooltip). Heights: xs 16px (inside compact selects and menus), sm 20px, md 24px; width from the mark's aspect, `max-w-28`.
 * - Local metadata (ComicInfo.xml, Local File): the Solar document glyph (20px, h-5 w-5) + a short plain word (text-xs, no badge).
 * The source's colour is not used here: it marks only the selected value and the column-header underline (reconciler).
 * Non-interactive (a span). Where only a glyph fits (a tiny inline text position) use `foundations.sourceGlyph` instead.
 */
import React, { ReactElement } from "react";
import { cx } from "./cx";
import { sourceGlyph } from "../foundations";
import cvMark from "../../../assets/sources/cv.svg";
import locgMark from "../../../assets/sources/locg.svg";
import gcdMark from "../../../assets/sources/gcd.svg";
import metronMark from "../../../assets/sources/metron.svg";

export type SourceMarkKey = "comicvine" | "metron" | "gcd" | "locg" | "comicInfo" | "inferredMetadata";

/** Human-readable name of each source (accessible name and `title` of its mark). */
export const SOURCE_NAMES = {
  comicvine: "ComicVine",
  metron: "Metron",
  gcd: "Grand Comics Database",
  locg: "League of Comic Geeks",
  comicInfo: "ComicInfo.xml",
  inferredMetadata: "Local File",
} as const satisfies Record<SourceMarkKey, string>;

/** The short plain word shown beside the document glyph, only for the two sources without a logo (sm / md). */
export const SOURCE_WORD: Partial<Record<SourceMarkKey, { sm: string; md: string }>> = {
  comicInfo: { sm: "ComicInfo", md: "ComicInfo" },
  inferredMetadata: { sm: "Local", md: "Local file" },
};

/**
 * Solar bold-duotone glyph for each source that has no logo of its own to show (foundations.sourceGlyph): local metadata's mark and
 * the Match panel's Metron / GCD glyphs. ComicVine has none: it is always its real logo.
 */
export const SOURCE_GLYPH: Partial<Record<SourceMarkKey, string>> = {
  metron: sourceGlyph.metron,
  gcd: sourceGlyph.gcd,
  locg: sourceGlyph.locg,
  comicInfo: sourceGlyph.comicinfo,
  inferredMetadata: sourceGlyph.local,
};

/** The provider logos; local metadata has none and uses its document glyph. */
export const SOURCE_LOGO: Partial<Record<SourceMarkKey, string>> = {
  comicvine: cvMark,
  metron: metronMark,
  gcd: gcdMark,
  locg: locgMark,
};

/**
 * The provider logos are monochrome single-path SVGs (`assets/sources/<id>.svg`, `fill="currentColor"`) drawn through a CSS mask,
 * like the publisher logos: transparent, in the surrounding text colour. Width / height of each file's viewBox, so the mark can
 * reserve its width.
 */
export const SOURCE_LOGO_ASPECT: Partial<Record<SourceMarkKey, number>> = {
  comicvine: 450.8 / 381.8,
  metron: 569 / 617,
  gcd: 763 / 536,
  locg: 1219 / 240,
};

export interface SourceMarkProps {
  source: SourceMarkKey;
  /** xs: compact select / menu rows (16px high; text-only sources use the sm word). sm: inside cards, "from X", "agree", lists (20px high). md: column headers and "Use all from" (24px high). */
  size?: "xs" | "sm" | "md";
  className?: string;
  /** Replaces the default colour classes (not merged); only for a surface that needs another colour (e.g. the pale yellow wanted card). */
  colorClassName?: string;
}

const HEIGHT = { xs: 16, sm: 20, md: 24 } as const;
/** Default colour of a source logo, the same pair the publisher logos use. */
const DEFAULT_COLOUR = "text-slate-900 dark:text-slate-100";

export function SourceMark({ source, size = "sm", className, colorClassName = DEFAULT_COLOUR }: SourceMarkProps): ReactElement {
  const logo = SOURCE_LOGO[source];
  const name = SOURCE_NAMES[source];
  if (logo) {
    const height = HEIGHT[size];
    const mask = `url("${logo}") center / contain no-repeat`;
    return (
      <span
        role="img"
        aria-label={name}
        title={name}
        data-source-mark={source}
        data-mark-size={size}
        className={cx("inline-block max-w-28 shrink-0 bg-current align-middle", colorClassName, className)}
        style={{ height, width: Math.round(height * (SOURCE_LOGO_ASPECT[source] ?? 1)), WebkitMask: mask, mask }}
      />
    );
  }
  return (
    <span
      title={name}
      data-source-mark={source}
      data-mark-size={size}
      className={cx("inline-flex min-w-0 max-w-full items-center gap-1 text-xs", className)}
    >
      <i aria-hidden="true" className={cx(SOURCE_GLYPH[source], "h-5 w-5 shrink-0")} />
      <span className="truncate">{SOURCE_WORD[source]?.[size === "xs" ? "sm" : size] ?? name}</span>
    </span>
  );
}
