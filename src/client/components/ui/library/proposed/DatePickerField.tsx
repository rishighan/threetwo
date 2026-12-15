/**
 * PROPOSED (not approved). Date field: a text input (typed `yyyy-mm-dd`) with a calendar button that opens a day picker.
 * Fits the Field/Input look; the label comes from the surrounding Field.
 */
import React, { useState } from "react";
import { DayPicker } from "react-day-picker";
import { format, isValid, parse } from "date-fns";
import { Input } from "../../forms/Input";
import { IconButton } from "../../primitives";

export interface DatePickerFieldProps {
  id?: string;
  value?: Date;
  onChange: (date: Date | undefined) => void;
  disabled?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

const FORMAT = "yyyy-MM-dd";

export const DatePickerField = ({ value, onChange, disabled, ...rest }: DatePickerFieldProps) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(value ? format(value, FORMAT) : "");
  return (
    <div className="relative w-56">
      <div className="flex gap-2">
        <Input
          {...rest}
          disabled={disabled}
          placeholder={FORMAT}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const d = parse(e.target.value, FORMAT, new Date());
            onChange(isValid(d) ? d : undefined);
          }}
        />
        <IconButton icon="icon-[solar--calendar-bold-duotone]" label="Pick a date" disabled={disabled} onClick={() => setOpen((o) => !o)} />
      </div>
      {open && (
        <div role="dialog" aria-label="Calendar" className="absolute z-10 mt-1 rounded-lg border border-slate-300 bg-white p-2 shadow-lg dark:border-slate-600 dark:bg-slate-800">
          <DayPicker
            mode="single"
            selected={value}
            onSelect={(d) => {
              onChange(d);
              setText(d ? format(d, FORMAT) : "");
              setOpen(false);
            }}
          />
        </div>
      )}
    </div>
  );
};
