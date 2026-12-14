import React from "react";
import { a11y, FieldProps, inputClass } from "./types";

export const SelectField = ({ id, def, value, onChange, disabled, errorId }: FieldProps) => (
  <select
    id={id}
    {...a11y(errorId)}
    className={inputClass}
    value={typeof value === "string" ? value : ""}
    disabled={disabled}
    onChange={(e) => onChange(e.target.value)}
  >
    {typeof value !== "string" && <option value="" />}
    {(def.options ?? []).map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </select>
);
