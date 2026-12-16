import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { cx } from "../../../../ui/primitives"
import { sourceLogoSurface } from "../../../../ui/foundations"
import { SOURCE_GLYPH, SOURCE_LOGO, SOURCE_WORD } from "./reconciler.utils"

export interface SourceMarkProps {
  source: SourceKey
  /** sm: inside cards, "from X", "agree", lists (20px logo). md: column headers and "Use all from" (24px logo). */
  size?: "sm" | "md"
  className?: string
}

/**
 * How the reconciler names a metadata source: a source is shown by its logo alone; no logo, document glyph + short word.
 * - Providers (ComicVine, Metron, GCD, LoCG): the real logo, no chip and no visible name, on `foundations.sourceLogoSurface`
 *   (dark tile with small padding, because Metron's logo is white on transparent). The tile is `role="img"` with the
 *   source's full name as `aria-label` and `title` (tooltip); the `<img>` itself is decorative (`alt=""`).
 *   Heights: sm 20px (`h-5` tile), md 24px (`h-6` tile); the logo is the tile minus its padding; max width `max-w-28`.
 * - Local metadata (ComicInfo.xml, Local File): the Solar document glyph + a short plain word (text-xs, no badge).
 * The source's colour is not used here: it marks only the selected value and the column-header underline.
 * Non-interactive (a span). A clickable mark is wrapped in a real <button> (see `ReconcilerHeader`).
 */
export function SourceMark({ source, size = "sm", className }: SourceMarkProps): ReactElement {
  const logo = SOURCE_LOGO[source]
  const name = SOURCE_LABELS[source]
  if (logo) {
    return (
      <span
        role="img"
        aria-label={name}
        title={name}
        data-source-mark={source}
        data-mark-size={size}
        className={cx(
          "inline-flex max-w-28 shrink-0 items-center rounded px-1",
          size === "md" ? "h-6 py-0.5" : "h-5 py-0.5",
          sourceLogoSurface,
          className,
        )}
      >
        <img src={logo} alt="" className="h-full w-auto max-w-full object-contain" />
      </span>
    )
  }
  return (
    <span
      title={name}
      data-source-mark={source}
      data-mark-size={size}
      className={cx("inline-flex min-w-0 max-w-full items-center gap-1 text-xs", className)}
    >
      <i aria-hidden="true" className={cx(SOURCE_GLYPH[source], "h-4 w-4 shrink-0")} />
      <span className="truncate">{SOURCE_WORD[source]?.[size] ?? name}</span>
    </span>
  )
}
