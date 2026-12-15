import React from "react";
import { Toggle } from "../../../ui/forms";
import { a11y, FieldProps } from "./types";

export const ToggleField = ({ id, value, onChange, disabled, errorId, describedBy }: FieldProps) => (
  <Toggle
    id={id}
    {...a11y(errorId, describedBy)}
    checked={value === true}
    disabled={disabled}
    onChange={(checked) => onChange(checked)}
  />
);
