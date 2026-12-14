import React from "react";
import { FieldProps, inputClass } from "./types";

export const SelectField = ({ id, def, value, onChange, disabled }: FieldProps) => (
  <select
    id={id}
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
