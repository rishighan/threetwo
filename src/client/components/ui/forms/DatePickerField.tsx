/**
 * Date field: a text input (typed `yyyy-mm-dd`) with a calendar button that opens a day picker.
 * Fits the Field/Input look; the label comes from the surrounding Field.
 */
import React, { useEffect, useId, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/style.css";
import { format, isValid, parse } from "date-fns";
import { Input } from "./Input";
import { IconButton } from "../primitives";

export interface DatePickerFieldProps {
  id?: string;
  value?: Date;
  onChange: (date: Date | undefined) => void;
  disabled?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

const FORMAT = "yyyy-MM-dd";
const parseText = (t: string) => parse(t, FORMAT, new Date());

export const DatePickerField = ({ value, onChange, disabled, ...rest }: DatePickerFieldProps) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value ? format(value, FORMAT) : "");
  const root = useRef<HTMLDivElement>(null);
  const popoverId = useId();

  // Re-sync the typed text when the value changes from outside (form reset, other control), without clobbering a half-typed date.
  useEffect(() => {
    if (value) {
      if (format(value, FORMAT) !== text) setText(format(value, FORMAT));
    } else if (isValid(parseText(text))) {
      setText("");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const trigger = () => root.current?.querySelector<HTMLButtonElement>("button[aria-controls]") ?? null;
  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) trigger()?.focus();
  };

  // Escape and a click outside close the calendar.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  // Move focus into the calendar (selected or today's day, else the first enabled day) when it opens.
  useEffect(() => {
    if (!open) return;
    const pop = root.current?.querySelector<HTMLElement>('[role="dialog"]');
    (pop?.querySelector<HTMLElement>('button[tabindex="0"]') ?? pop?.querySelector<HTMLElement>("button:not([disabled])"))?.focus();
  }, [open]);

  return (
    <div
      ref={root}
      className="relative w-56"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close(true);
        }
      }}
    >
      <div className="flex gap-2">
        <Input
          {...rest}
          disabled={disabled}
          placeholder={FORMAT}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const d = parseText(e.target.value);
            onChange(isValid(d) ? d : undefined);
          }}
        />
        <IconButton
          icon="icon-[solar--calendar-bold-duotone]"
          label="Pick a date"
          disabled={disabled}
          aria-expanded={open}
          aria-controls={popoverId}
          onClick={() => setOpen((o) => !o)}
        />
      </div>
      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-label="Calendar"
          className="absolute z-10 mt-1 rounded-lg border border-slate-300 bg-white p-2 text-slate-900 shadow-lg dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        >
          <DayPicker
            // `.rdp-root` declares these variables on itself, so they must be set on the same element (important) to beat its defaults.
            className="[--rdp-accent-background-color:#e2e8f0]! [--rdp-accent-color:#334155]! dark:[--rdp-accent-background-color:#475569]! dark:[--rdp-accent-color:#e2e8f0]!"
            mode="single"
            selected={value}
            defaultMonth={value}
            onSelect={(d) => {
              onChange(d);
              setText(d ? format(d, FORMAT) : "");
              close(true);
            }}
          />
        </div>
      )}
    </div>
  );
};
