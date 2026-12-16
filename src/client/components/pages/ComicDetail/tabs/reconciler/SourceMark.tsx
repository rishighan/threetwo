import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { cx } from "../../../../ui/primitives"
import { SOURCE_GLYPH, SOURCE_LOGO, SOURCE_LOGO_ASPECT, SOURCE_WORD } from "./reconciler.utils"

export interface SourceMarkProps {
  source: SourceKey
  /** sm: inside cards, "from X", "agree", lists (20px high). md: column headers and "Use all from" (24px high). */
  size?: "sm" | "md"
  className?: string
  /** Replaces the default colour classes (not merged); only for a surface that needs another colour (e.g. the pale yellow wanted card). */
  colorClassName?: string
}

const HEIGHT = { sm: 20, md: 24 } as const
/** Default colour of a source logo, the same pair the publisher logos use. */
const DEFAULT_COLOUR = "text-slate-900 dark:text-slate-100"

/**
 * How the reconciler names a metadata source: a source is shown by its logo alone; no logo, document glyph + short word.
 * - Providers (ComicVine, Metron, GCD, LoCG): a transparent single-colour mark, no tile, no padding, no background and no visible
 *   name. Like the publisher logos it is a CSS mask over `bg-current` (the SVGs are in `assets/sources`, `fill="currentColor"`), so it
 *   takes the text colour: `text-slate-900 dark:text-slate-100` unless `colorClassName` replaces it. The span is `role="img"` with the
 *   source's full name as `aria-label` and `title` (tooltip). Heights: sm 20px, md 24px; width from the mark's aspect, `max-w-28`.
 * - Local metadata (ComicInfo.xml, Local File): the Solar document glyph (20px, h-5 w-5) + a short plain word (text-xs, no badge).
 * The source's colour is not used here: it marks only the selected value and the column-header underline.
 * Non-interactive (a span). The "Use all" button sits beside it in the column header (see `SourceColumnHeaders`).
 */
export function SourceMark({ source, size = "sm", className, colorClassName = DEFAULT_COLOUR }: SourceMarkProps): ReactElement {
  const logo = SOURCE_LOGO[source]
  const name = SOURCE_LABELS[source]
  if (logo) {
    const height = HEIGHT[size]
    const mask = `url("${logo}") center / contain no-repeat`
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
    )
  }
  return (
    <span
      title={name}
      data-source-mark={source}
      data-mark-size={size}
      className={cx("inline-flex min-w-0 max-w-full items-center gap-1 text-xs", className)}
    >
      <i aria-hidden="true" className={cx(SOURCE_GLYPH[source], "h-5 w-5 shrink-0")} />
      <span className="truncate">{SOURCE_WORD[source]?.[size] ?? name}</span>
    </span>
  )
}
