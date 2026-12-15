import React from "react";
import { Button } from "../../../ui/primitives";
import { Input } from "../../../ui/forms";
import { border, surface, text } from "../../../ui/foundations";
import { a11y, FieldProps } from "./types";

interface Props extends FieldProps {
  hasValue: boolean;
  cleared: boolean;
  onClear: (cleared: boolean) => void;
}

/**
 * Never renders a stored secret (nor the MASK placeholder); only what the user types into the Change input.
 * The stored state is shown as a lock icon plus "set" / "not set" / "will be cleared".
 */
export const SecretField = ({ id, def, value, onChange, disabled, errorId, describedBy, hasValue, cleared, onClear }: Props) => {
  const [changing, setChanging] = React.useState(false);
  if (changing) {
    return (
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <Input
            id={id}
            {...a11y(errorId, describedBy)}
            type="password"
            autoFocus
            autoComplete="new-password"
            placeholder="New value"
            disabled={disabled}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
        <Button
          variant="secondary"
          onClick={() => {
            setChanging(false);
            onChange("");
          }}
        >
          Cancel
        </Button>
      </div>
    );
  }
  const stateIcon = cleared
    ? "icon-[solar--trash-bin-minimalistic-bold-duotone]"
    : hasValue
      ? "icon-[solar--lock-keyhole-minimalistic-bold-duotone]"
      : "icon-[solar--lock-keyhole-minimalistic-unlocked-bold-duotone]";
  return (
    <div role="group" aria-label={def.label} className="flex items-center gap-2">
      <div
        className={`flex min-h-[38px] flex-1 items-center gap-2 rounded-lg border px-3 py-2 text-sm ${border.control} ${surface.subtle} ${
          cleared ? "text-red-700 dark:text-red-300" : hasValue ? text.secondary : text.muted
        }`}
      >
        <i aria-hidden="true" className={`${stateIcon} h-4 w-4 shrink-0`} />
        <span>{cleared ? "will be cleared" : hasValue ? "set" : "not set"}</span>
      </div>
      {!disabled && (
        <Button
          variant="secondary"
          aria-label={`Change ${def.label}`}
          onClick={() => {
            onClear(false);
            setChanging(true);
          }}
        >
          Change
        </Button>
      )}
      {!disabled && hasValue && !cleared && (
        <Button variant="ghost" aria-label={`Clear ${def.label}`} onClick={() => onClear(true)}>
          Clear
        </Button>
      )}
    </div>
  );
};
