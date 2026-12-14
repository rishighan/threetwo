import React from "react";
import { a11y, FieldProps, inputClass } from "./types";

export const TextField = ({ id, def, value, onChange, disabled, errorId }: FieldProps) => (
  <input
    id={id}
    {...a11y(errorId)}
    type={def.type === "url" ? "url" : "text"}
    className={inputClass}
    value={typeof value === "string" ? value : ""}
    disabled={disabled}
    onChange={(e) => onChange(e.target.value)}
  />
);
