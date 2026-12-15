import React from "react";
import { Input } from "../../../ui/forms";
import { a11y, FieldProps } from "./types";

export const TextField = ({ id, def, value, onChange, disabled, errorId, describedBy }: FieldProps) => (
  <Input
    id={id}
    {...a11y(errorId, describedBy)}
    type={def.type === "url" ? "url" : "text"}
    className={def.type === "path" ? "font-hasklig" : undefined}
    value={typeof value === "string" ? value : ""}
    disabled={disabled}
    onChange={(e) => onChange(e.target.value)}
  />
);
