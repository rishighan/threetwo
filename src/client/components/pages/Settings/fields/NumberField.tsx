import React from "react";
import { Input } from "../../../ui/forms";
import { a11y, FieldProps } from "./types";

/** Passes the raw string through; buildPatch converts or treats empty as reset. */
export const NumberField = ({ id, def, value, onChange, disabled, errorId, describedBy }: FieldProps) => (
  <Input
    id={id}
    {...a11y(errorId, describedBy)}
    className="w-40"
    type="number"
    min={def.min}
    max={def.max}
    value={value === undefined || value === null ? "" : String(value)}
    disabled={disabled}
    onChange={(e) => onChange(e.target.value)}
  />
);
