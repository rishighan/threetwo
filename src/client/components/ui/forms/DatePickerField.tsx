/**
 * Date field. Two modes, both opening the shared `DayCalendar` popover (Escape or an outside click closes it, Escape and a pick return
 * focus to the trigger; the calendar's own arrow keys / Home / End / PageUp / PageDown move between days):
 * - `variant="typeable"` (default): a text input (typed `yyyy-mm-dd`) with a calendar IconButton.
 * - `variant="picker"`: no text input; one Button-style trigger with the calendar glyph and the chosen date in a readable form
 *   ("Wed, Dec 9, 2026", `formatPickerDate`), or "Pick a date" when there is none. For places where nobody types a date (pull list).
 * Fits the Field/Input look; the label comes from the surrounding Field.
 */
import React, { useEffect, useId, useRef, useState } from "react";
import { format, isValid, parse } from "date-fns";
import { Input } from "./Input";
import { Button, IconButton } from "../primitives";
import { DayCalendar, calendarPopoverClassName } from "./DayCalendar";

export interface DatePickerFieldProps {
  id?: string;
  value?: Date;
  onChange: (date: Date | undefined) => void;
  disabled?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  /** `typeable` (default): text input + calendar button. `picker`: a single button showing the date, no typing. */
  variant?: "typeable" | "picker";
}

/** The picker trigger's readable date, e.g. "Wed, Dec 9, 2026". */
export const formatPickerDate = (d: Date) => format(d, "EEE, MMM d, yyyy");

const FORMAT = "yyyy-MM-dd";
const parseText = (t: string) => parse(t, FORMAT, new Date());

export const DatePickerField = ({ value, onChange, disabled, variant = "typeable", ...rest }: DatePickerFieldProps) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value ? format(value, FORMAT) : "");
  const root = useRef<HTMLDivElement>(null);
  const popoverId = useId();
  const valueId = useId();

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
      className={variant === "picker" ? "relative w-fit" : "relative w-56"}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close(true);
        }
      }}
    >
      {variant === "picker" ? (
        <Button
          id={rest.id}
          variant="secondary"
          icon="icon-[solar--calendar-bold-duotone]"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={popoverId}
          // Named by the Field label plus the shown date ("Week of Wed, Dec 9, 2026"); without a Field, by the date alone.
          aria-labelledby={rest.id ? `${rest.id}-label ${valueId}` : undefined}
          aria-describedby={rest["aria-describedby"]}
          aria-invalid={rest["aria-invalid"]}
          data-variant="picker"
          onClick={() => setOpen((o) => !o)}
        >
          <span id={valueId}>{value ? formatPickerDate(value) : "Pick a date"}</span>
        </Button>
      ) : (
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
      )}
      {open && (
        <div
          id={popoverId}
          role="dialog"
          aria-label="Calendar"
          className={`absolute z-10 mt-1 ${calendarPopoverClassName}`}
        >
          <DayCalendar
            mode="single"
            selected={value}
            defaultMonth={value}
            onSelect={(d) => {
              // The picker always shows a date: clicking the chosen day again just closes the calendar.
              if (!d && variant === "picker") return close(true);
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
