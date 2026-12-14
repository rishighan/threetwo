import React from "react";
import { FieldProps } from "./types";
import { NumberField } from "./NumberField";

/** Durations are stored in milliseconds (see the registry help text). */
export const DurationField = (props: FieldProps) => (
  <div className="flex items-center gap-2">
    <NumberField {...props} />
    <span className="text-sm text-gray-500">ms</span>
  </div>
);
