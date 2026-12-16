import React, { ReactElement } from "react"
import { SourceKey, SOURCE_LABELS } from "./useReconciler"
import { SOURCE_ICONS, SOURCE_BG_COLORS } from "./reconciler.utils"
import { Icon } from "../../../../ui/primitives"

/**
 * The source badge of the comic details page: the coloured provider logo (or the file glyph for local metadata) + the full source name
 * on a tinted rounded chip (`SOURCE_ICONS` + `SOURCE_BG_COLORS`). Shared by the details page (`VolumeInformation`) and the reconciler's
 * "Use all from" buttons so the two stay identical. Presentational (a span); the caller adds any <button> / <dd> around it.
 */
export function SourceChip({ source }: { source: SourceKey }): ReactElement {
  const iconValue = SOURCE_ICONS[source]
  const isIconClass = iconValue.startsWith("icon-[")
  return (
    <span
      data-source-chip={source}
      className={`inline-flex items-center ${SOURCE_BG_COLORS[source]} text-slate-800 text-xs font-medium px-2 rounded-md dark:text-slate-100`}
    >
      <span className="pr-1 pt-1">
        {isIconClass ? (
          <Icon icon={iconValue} size="sm" />
        ) : (
          <img src={iconValue} alt={SOURCE_LABELS[source]} className="w-5 h-5 object-contain" />
        )}
      </span>
      <span className="text-slate-500 dark:text-slate-100">{SOURCE_LABELS[source] ?? source}</span>
    </span>
  )
}
