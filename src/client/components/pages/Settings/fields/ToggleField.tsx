import React from "react";
import { a11y, FieldProps } from "./types";

export const ToggleField = ({ id, value, onChange, disabled, errorId }: FieldProps) => (
  <input
    id={id}
    {...a11y(errorId)}
    type="checkbox"
    role="switch"
    className="h-5 w-5 rounded"
    checked={value === true}
    disabled={disabled}
    onChange={(e) => onChange(e.target.checked)}
  />
);
