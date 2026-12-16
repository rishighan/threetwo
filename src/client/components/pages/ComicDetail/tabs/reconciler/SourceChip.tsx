import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { Badge, cx } from "../../../../ui/primitives"
import { sourceLogoSurface } from "../../../../ui/foundations"
import { SOURCE_GLYPH, SOURCE_LOGO, SOURCE_SHORT } from "./reconciler.utils"

export interface SourceChipProps {
  source: SourceKey
  /** sm: inside cards, "from X", "agree", lists (short name). md: column headers and "Use all from" (full name). */
  size?: "sm" | "md"
  className?: string
}

/**
 * How the reconciler names a metadata source: ONE chip, always logo (or glyph) + the written name.
 * It is the approved `Badge` (neutral soft, rounded-md, same padding / type recipe) with the logo as part of its
 * content: Badge's API is unchanged, its text slot just holds the logo tile + name.
 * - Providers (ComicVine, Metron, GCD, LoCG): the real logo (`<img>`, decorative `alt=""` because the name is written
 *   beside it) on `foundations.sourceLogoSurface` (dark tile, because Metron's logo is white on transparent), then the name.
 * - Local metadata (ComicInfo.xml, Local File): Badge's own leading document glyph, then the name.
 * The source's colour is not used here: it marks only the selected value and the column-header underline.
 * Non-interactive (a span). A clickable chip wraps this in a real <button> (see `ReconcilerHeader`).
 */
export function SourceChip({ source, size = "sm", className }: SourceChipProps): ReactElement {
  const logo = SOURCE_LOGO[source]
  const name = size === "md" ? SOURCE_LABELS[source] : SOURCE_SHORT[source]
  return (
    <span data-source-mark={source} data-chip-size={size} className={cx("inline-flex min-w-0 max-w-full", className)}>
      <Badge size={size} icon={logo ? undefined : SOURCE_GLYPH[source]} className="min-w-0">
        <span className="flex min-w-0 items-center gap-1.5">
          {logo && (
            <span className={cx("inline-flex h-4 shrink-0 items-center rounded px-0.5", sourceLogoSurface)}>
              <img src={logo} alt="" className="h-3 w-auto" />
            </span>
          )}
          <span className="truncate">{name}</span>
        </span>
      </Badge>
    </span>
  )
}
