/**
 * react-select theming that matches Input: border, focus ring, menu, option states, dark mode.
 * Use through `classNames` + `unstyled` so no inline colour styles are needed:
 *   <Select unstyled classNames={multiSelectClassNames()} isMulti ... />
 */
import React from "react";
import Select, { ClassNamesConfig, GroupBase, Props } from "react-select";
import { cx } from "../primitives/cx";
import { bad, boxIdle } from "./controlStyles";

export const multiSelectClassNames = <O, M extends boolean = boolean, G extends GroupBase<O> = GroupBase<O>>(invalid?: boolean): ClassNamesConfig<O, M, G> => ({
  control: (s) =>
    cx(
      "min-h-[2.375rem] rounded-lg border bg-white px-1 text-sm text-slate-900 transition-colors dark:bg-slate-800 dark:text-white",
      s.isDisabled && "cursor-not-allowed bg-slate-100 text-slate-500 dark:bg-slate-900",
      s.isFocused ? "border-slate-500 ring-2 ring-slate-400/40 dark:border-slate-400" : invalid ? bad : boxIdle,
    ),
  valueContainer: () => "gap-1 px-2 py-0.5",
  placeholder: () => "text-slate-400 dark:text-slate-500",
  input: () => "text-slate-900 dark:text-white",
  singleValue: () => "text-slate-900 dark:text-white",
  multiValue: () => "rounded-md bg-slate-100 text-slate-800 dark:bg-slate-400 dark:text-slate-900",
  multiValueLabel: () => "px-2 py-0.5 text-xs font-medium",
  multiValueRemove: () => "rounded-r-md px-1 hover:bg-red-100 hover:text-red-800 dark:hover:bg-red-300 dark:hover:text-red-950",
  indicatorSeparator: () => "hidden",
  dropdownIndicator: () => "px-2 text-slate-500",
  clearIndicator: () => "px-2 text-slate-500 hover:text-slate-700",
  menu: () => "mt-1 overflow-hidden rounded-lg border border-slate-300 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-800",
  option: (s) =>
    cx(
      "cursor-pointer px-3 py-2 text-sm",
      s.isSelected ? "bg-slate-700 text-white dark:bg-slate-300 dark:text-slate-900" : s.isFocused ? "bg-slate-100 dark:bg-slate-700" : "text-slate-900 dark:text-white",
    ),
  noOptionsMessage: () => "px-3 py-2 text-sm text-slate-500",
});

export const MultiSelect = <O, M extends boolean = true, G extends GroupBase<O> = GroupBase<O>>(props: Props<O, M, G> & { invalid?: boolean }) => {
  const { invalid, ...rest } = props;
  return <Select<O, M, G> unstyled isMulti={true as M} classNames={multiSelectClassNames<O, M, G>(invalid)} {...rest} />;
};
