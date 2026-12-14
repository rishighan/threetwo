import React from "react";
import { FieldProps, inputClass } from "./types";

export const TextField = ({ id, def, value, onChange, disabled }: FieldProps) => (
  <input
    id={id}
    type={def.type === "url" ? "url" : "text"}
    className={inputClass}
    value={typeof value === "string" ? value : ""}
    disabled={disabled}
    onChange={(e) => onChange(e.target.value)}
  />
);
