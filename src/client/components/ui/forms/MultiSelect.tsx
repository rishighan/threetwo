/**
 * react-select theming that matches Input: border, focus ring, menu, option states, dark mode.
 * Use through `classNames` + `unstyled` so no inline colour styles are needed:
 *   <Select unstyled classNames={multiSelectClassNames()} isMulti ... />
 */
import React, { ReactNode } from "react";
import Select, { ClassNamesConfig, DropdownIndicatorProps, GroupBase, Props, components } from "react-select";
import { Icon } from "../primitives/Icon";
import { SourceMark, type SourceMarkKey } from "../primitives/SourceMark";
import { cx } from "../primitives/cx";
import { bad, boxIdle } from "./controlStyles";

/**
 * `compact` (2026-12-16, action menus): option rows are `py-1.5` (32px with text-sm) instead of `py-2`, with a smaller end padding
 * (`pl-3 pr-2` instead of `px-3`: owner "right padding of the option items reduced a smidge"), and the menu is at least
 * as wide as the trigger (`min-w-full`) so a short trigger never clips an option. The trigger's right side is tighter too: the chevron
 * has `pl-1 pr-2` and the value `pr-1` (a 37px right and 13px left overhead, border and `px-1` included), which `Menu`'s sizer reproduces.
 * Everything else is the same recipe.
 */
export interface MultiSelectStyleOptions {
  compact?: boolean;
}

export const multiSelectClassNames = <O, M extends boolean = boolean, G extends GroupBase<O> = GroupBase<O>>(
  invalid?: boolean,
  { compact = false }: MultiSelectStyleOptions = {},
): ClassNamesConfig<O, M, G> => ({
  control: (s) =>
    cx(
      "min-h-[2.375rem] rounded-lg border bg-white px-1 text-sm text-slate-900 transition-colors dark:bg-slate-800 dark:text-white",
      s.isDisabled && "cursor-not-allowed bg-slate-100 text-slate-500 dark:bg-slate-900",
      s.isFocused ? "border-slate-500 ring-2 ring-slate-400/40 dark:border-slate-400" : invalid ? bad : boxIdle,
    ),
  valueContainer: () => cx("gap-1 py-0.5", compact ? "pl-2 pr-1" : "px-2"),
  placeholder: () => "text-slate-400 dark:text-slate-500",
  input: () => "text-slate-900 dark:text-white",
  singleValue: () => "text-slate-900 dark:text-white",
  multiValue: () => "rounded-md bg-slate-100 text-slate-800 dark:bg-slate-600 dark:text-white",
  multiValueLabel: () => "px-2 py-0.5 text-xs font-medium",
  multiValueRemove: () => "rounded-r-md px-1 hover:bg-red-100 hover:text-red-800 dark:hover:bg-red-300 dark:hover:text-red-950",
  indicatorSeparator: () => "hidden",
  dropdownIndicator: () => cx(compact ? "pl-1 pr-2" : "px-2", "text-slate-500"),
  clearIndicator: () => "px-2 text-slate-500 hover:text-slate-700",
  menu: () =>
    cx("mt-1 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-800", compact && "z-20 min-w-full"),
  groupHeading: () => "px-3 pt-2 pb-1 text-xs font-medium text-slate-500 dark:text-slate-400",
  option: (s) =>
    cx(
      "cursor-pointer text-sm",
      compact ? "py-1.5 pl-3 pr-2" : "px-3 py-2",
      s.isSelected ? "bg-slate-200 font-medium text-slate-900 dark:bg-slate-600 dark:text-white" : s.isFocused ? "bg-slate-100 text-slate-900 dark:bg-slate-700 dark:text-white" : "text-slate-900 dark:text-white",
    ),
  noOptionsMessage: () => "px-3 py-2 text-sm text-slate-500",
});

/** react-select's own chevron replaced by the house linear chevron (arrows and chevrons are Solar `-linear`). */
const DropdownIndicator = <O, M extends boolean, G extends GroupBase<O>>(props: DropdownIndicatorProps<O, M, G>) => {
  // resolved at render time (not import time) so a test double of react-select without `components` still loads
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const Base = components.DropdownIndicator as React.ComponentType<any>;
  return (
    <Base {...props}>
      <Icon icon="icon-[solar--alt-arrow-down-linear]" size="sm" />
    </Base>
  );
};

/**
 * An option that names itself with a leading mark: a metadata source's logo (`source`, the shared `SourceMark`, xs (16px), with the source
 * name as its accessible name) or else a Solar glyph (`icon`, 20px). The text `label` always stays visible beside the mark (a menu of
 * actions: "[logo] Match on ComicVine"); a string label also keeps react-select's announcements readable.
 */
export interface MarkedOption {
  value: string;
  label: string;
  source?: SourceMarkKey;
  /** Full literal Iconify class, used only when there is no `source`. */
  icon?: string;
}

/** Leading mark of a MarkedOption, in a 24px slot (w-6) so every label starts at the same x (the widest mark, GCD at 16px high, is 23px; glyphs are 20px). */
export const OptionMark = ({ source, icon }: Pick<MarkedOption, "source" | "icon">): ReactNode =>
  source || icon ? (
    <span className="inline-flex w-6 shrink-0 items-center justify-center" data-option-mark={source ?? "icon"}>
      {source ? <SourceMark source={source} size="xs" colorClassName="text-current" /> : <Icon icon={icon!} size="md" />}
    </span>
  ) : null;

/**
 * Pass as `formatOptionLabel` to a react-select of MarkedOptions: the same row in the menu and in the trigger (single value),
 * `text-sm`, mark then label.
 */
export const formatMarkedOption = (o: MarkedOption): ReactNode => (
  <span className="inline-flex min-w-0 items-center gap-2 text-sm">
    <OptionMark source={o.source} icon={o.icon} />
    <span className="truncate">{o.label}</span>
  </span>
);

/** Pass as `components={multiSelectComponents}` next to `classNames={multiSelectClassNames()}` on every react-select. */
export const multiSelectComponents = { DropdownIndicator };

export const MultiSelect = <O, M extends boolean = true, G extends GroupBase<O> = GroupBase<O>>(props: Props<O, M, G> & { invalid?: boolean }) => {
  const { invalid, ...rest } = props;
  return <Select<O, M, G> unstyled isMulti={true as M} classNames={multiSelectClassNames<O, M, G>(invalid)} components={multiSelectComponents} {...rest} />;
};
