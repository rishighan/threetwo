/**
 * The calendar body shared by every date popover (DatePickerField and the Dashboard pull-list date dialog).
 *
 * `react-day-picker` ships a stylesheet of its own (own font, own colours, blue accents); this component does NOT import it and
 * styles every part with house tokens instead: slate neutrals, `text-sm` caption and days, `text-xs` weekday labels, 32px day
 * buttons, a slate selected day, a slate ring for today, muted outside days, and the Icon pager arrows in IconButtons with
 * focus rings. Light and dark. Use `calendarPopoverClassName` on the surface that holds it.
 */
import React from "react";
import { DayPicker, type DayPickerProps, type PropsBase, type PropsSingle } from "react-day-picker";
import { IconButton } from "../primitives";
import { cx } from "../primitives/cx";

/** Popover surface for a calendar: white / slate-800, border, rounded-lg, shadow-lg, p-3, app font. */
export const calendarPopoverClassName =
  "rounded-lg border border-slate-300 bg-white p-3 font-sans text-sm text-slate-900 shadow-lg dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100";

const dayButton =
  "inline-flex h-8 w-8 items-center justify-center rounded-md text-sm text-slate-900 transition-colors hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:text-slate-100 dark:hover:bg-slate-700 dark:focus-visible:ring-slate-300";

const classNames: DayPickerProps["classNames"] = {
  root: "relative w-fit font-sans text-sm",
  months: "relative",
  month: "space-y-2",
  month_caption: "flex h-8 items-center pl-1 pr-20",
  caption_label: "text-sm font-semibold text-slate-900 dark:text-slate-100",
  nav: "absolute right-0 top-0 flex items-center gap-1",
  month_grid: "border-collapse",
  weekdays: "",
  weekday: "h-8 w-8 p-0 text-center text-xs font-medium text-slate-500 dark:text-slate-400",
  weeks: "",
  week: "",
  day: "h-8 w-8 p-0 text-center",
  day_button: dayButton,
  selected:
    "[&>button]:bg-slate-700 [&>button]:font-semibold [&>button]:text-white [&>button:hover]:bg-slate-700 dark:[&>button]:bg-slate-200 dark:[&>button]:text-slate-900 dark:[&>button:hover]:bg-slate-200",
  today: "[&>button]:ring-1 [&>button]:ring-slate-400 [&>button]:font-semibold dark:[&>button]:ring-slate-400",
  outside: "[&>button]:text-slate-400 dark:[&>button]:text-slate-500",
  disabled: "[&>button]:cursor-not-allowed [&>button]:opacity-40",
  hidden: "invisible",
};


const navButton = (dir: "previous" | "next") =>
  function NavButton({ className: _c, children: _ch, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
      <IconButton
        {...(props as React.ComponentPropsWithoutRef<"button">)}
        aria-label={undefined}
        icon={dir === "previous" ? "icon-[solar--arrow-left-linear]" : "icon-[solar--arrow-right-linear]"}
        label={props["aria-label"] ?? (dir === "previous" ? "Go to the previous month" : "Go to the next month")}
        className="h-8 w-8 text-slate-600! dark:text-slate-300!"
      />
    );
  };
const PreviousMonthButton = navButton("previous");
const NextMonthButton = navButton("next");

export type DayCalendarProps = Omit<PropsBase, "classNames" | "components"> & Omit<PropsSingle, "mode">;

export const DayCalendar = ({ className, ...props }: DayCalendarProps) => (
  <DayPicker
    {...props}
    mode="single"
    className={cx(className)}
    classNames={classNames}
    components={{ PreviousMonthButton, NextMonthButton }}
  />
);
