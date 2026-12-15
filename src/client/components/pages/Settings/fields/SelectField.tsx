import React from "react";
import { Select } from "../../../ui/forms";
import { a11y, FieldProps } from "./types";

export const SelectField = ({ id, def, value, onChange, disabled, errorId, describedBy }: FieldProps) => (
  <div className="max-w-xs">
  <Select
    id={id}
    {...a11y(errorId, describedBy)}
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
  </Select>
  </div>
);
