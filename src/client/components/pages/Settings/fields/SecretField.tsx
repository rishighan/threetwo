import React from "react";
import { Button, Icon } from "../../../ui/primitives";
import { Input } from "../../../ui/forms";
import { border, surface, text } from "../../../ui/foundations";
import { a11y, FieldProps } from "./types";

interface Props extends FieldProps {
  hasValue: boolean;
  cleared: boolean;
  onClear: (cleared: boolean) => void;
}

/**
 * Shows STATE, never characters: "Set" with a lock glyph, "Not set" (muted) with an unlocked glyph, or "Will be cleared".
 * Never renders a stored secret (nor the MASK placeholder), its length or dots; only what the user types into the input.
 * The input (type password, empty, placeholder "Enter new value") appears when the user chooses Change, or straight away
 * when the secret is Not set. Saving an empty value never clears a set secret (`buildPatch` skips empty / whitespace values;
 * only the explicit Clear button sends null), and the placeholder is never a value.
 */
export const SecretField = ({ id, def, value, onChange, disabled, errorId, describedBy, hasValue, cleared, onClear }: Props) => {
  const [changing, setChanging] = React.useState(false);
  const entering = !disabled && (changing || (!hasValue && !cleared));
  const stateIcon = cleared
    ? "icon-[solar--trash-bin-minimalistic-bold-duotone]"
    : hasValue
      ? "icon-[solar--lock-bold-duotone]"
      : "icon-[solar--lock-unlocked-bold-duotone]";
  const state = (
    <span
      data-testid="secret-state"
      className={`flex shrink-0 items-center gap-1.5 text-sm font-medium ${
        cleared ? "text-red-700 dark:text-red-300" : hasValue ? text.secondary : text.muted
      }`}
    >
      <Icon icon={stateIcon} size="sm" className="shrink-0" />
      <span>{cleared ? "Will be cleared" : hasValue ? "Set" : "Not set"}</span>
    </span>
  );
  if (entering) {
    return (
      <div className="flex items-center gap-3">
        {!changing && state}
        <div className="flex-1">
          <Input
            id={id}
            {...a11y(errorId, describedBy)}
            type="password"
            autoFocus={changing}
            autoComplete="new-password"
            placeholder="Enter new value"
            disabled={disabled}
            value={typeof value === "string" ? value : ""}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
        {changing && (
          <Button
            variant="secondary"
            onClick={() => {
              setChanging(false);
              onChange("");
            }}
          >
            Cancel
          </Button>
        )}
      </div>
    );
  }
  return (
    <div role="group" aria-label={def.label} className="flex items-center gap-2">
      <div className={`flex min-h-[38px] flex-1 items-center rounded-lg border px-3 py-2 ${border.control} ${surface.subtle}`}>{state}</div>
      {!disabled && (
        <Button
          variant="ghost"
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
