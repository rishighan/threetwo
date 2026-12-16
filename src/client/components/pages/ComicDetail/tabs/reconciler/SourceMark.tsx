import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { Icon, cx } from "../../../../ui/primitives"
import { sourceLogoSurface } from "../../../../ui/foundations"
import { SOURCE_GLYPH, SOURCE_LOGO, SOURCE_SHORT } from "./reconciler.utils"

export interface SourceMarkProps {
  source: SourceKey
  /**
   * Written name beside the mark: "none" (a provider shows its logo alone, its `alt` is the provider's name),
   * "full" (logo or glyph + the full name). A source without a logo (ComicInfo.xml, Local File) always writes its
   * name ("none" writes the short name), because its document glyph alone would not say which one it is.
   */
  name?: "none" | "full"
  className?: string
}

/**
 * How the reconciler names a metadata source.
 * - Providers (ComicVine, Metron, GCD, LoCG): the provider's own logo (`<img>`, 16px high, width from its aspect) on
 *   one small dark chip (`foundations.sourceLogoSurface`). The chip is the same for all four logos and both themes:
 *   Metron's logo is white on transparent and would vanish on the light page; the other three read on dark too.
 * - Local metadata (ComicInfo.xml, Local File): the Solar `document-text` glyph (`foundations.sourceGlyph`) + its name.
 * No colour dot: the logo / glyph + name carry identity. The source's colour is used once, elsewhere: the accent of
 * the selected value and the side-by-side column underline.
 */
export function SourceMark({ source, name = "none", className }: SourceMarkProps): ReactElement {
  const logo = SOURCE_LOGO[source]
  const label = SOURCE_LABELS[source]
  const written = name === "full" ? label : logo ? null : SOURCE_SHORT[source]

  return (
    <span data-source-mark={source} className={cx("inline-flex min-w-0 items-center gap-1.5", className)}>
      {logo ? (
        <span className={cx("inline-flex h-5 shrink-0 items-center rounded px-1", sourceLogoSurface)}>
          <img src={logo} alt={written ? "" : label} title={written ? undefined : label} className="h-4 w-auto" />
        </span>
      ) : (
        <span data-glyph={source} className="inline-flex shrink-0">
          <Icon icon={SOURCE_GLYPH[source]} size="sm" className="opacity-80" />
        </span>
      )}
      {written && <span className="truncate">{written}</span>}
    </span>
  )
}
