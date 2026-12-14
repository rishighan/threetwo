import React from "react";
import { a11y, FieldProps, inputClass } from "./types";

/** Passes the raw string through; buildPatch converts or treats empty as reset. */
export const NumberField = ({ id, def, value, onChange, disabled, errorId }: FieldProps) => (
  <input
    id={id}
    {...a11y(errorId)}
    type="number"
    className={inputClass}
    min={def.min}
    max={def.max}
    value={value === undefined || value === null ? "" : String(value)}
    disabled={disabled}
    onChange={(e) => onChange(e.target.value)}
  />
);
