import React from "react";
import { FieldProps } from "./types";

export const ToggleField = ({ id, value, onChange, disabled }: FieldProps) => (
  <input
    id={id}
    type="checkbox"
    role="switch"
    className="h-5 w-5 rounded"
    checked={value === true}
    disabled={disabled}
    onChange={(e) => onChange(e.target.checked)}
  />
);
