import React from "react";
import { a11y, FieldProps, inputClass } from "./types";

interface Props extends FieldProps {
  hasValue: boolean;
  cleared: boolean;
  onClear: (cleared: boolean) => void;
}

/** Never renders a stored secret; only what the user types into the Change input. */
export const SecretField = ({ id, def, value, onChange, disabled, errorId, hasValue, cleared, onClear }: Props) => {
  const [changing, setChanging] = React.useState(false);
  if (changing) {
    return (
      <div className="flex gap-2">
        <input
          id={id}
          {...a11y(errorId)}
          type="password"
          autoComplete="new-password"
          disabled={disabled}
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        />
        <button
          type="button"
          className="text-sm underline"
          onClick={() => {
            setChanging(false);
            onChange("");
          }}
        >
          Cancel
        </button>
      </div>
    );
  }
  return (
    <div role="group" aria-label={def.label} className="flex items-center gap-2">
      <span className="text-sm">
        {cleared ? "will be cleared" : hasValue ? "set" : "not set"}
      </span>
      {!disabled && (
        <button
          type="button"
          className="text-sm underline"
          aria-label={`Change ${def.label}`}
          onClick={() => {
            onClear(false);
            setChanging(true);
          }}
        >
          Change
        </button>
      )}
      {!disabled && hasValue && !cleared && (
        <button
          type="button"
          className="text-sm underline"
          aria-label={`Clear ${def.label}`}
          onClick={() => onClear(true)}
        >
          Clear
        </button>
      )}
    </div>
  );
};
