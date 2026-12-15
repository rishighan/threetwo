/**
 * Story-only helper: renders one approved form control in every state. Not part of the library.
 */
import React, { ReactNode, useState } from "react";
import { Field, Input, Select, TextArea, Toggle } from "../../../forms";
import type { ToggleProps } from "../../../forms";

export type ControlName = "Field" | "Input" | "TextArea" | "Select" | "Toggle";

export const NOTE = "Boxed style: bordered box, label above, slate focus ring, slate switch.";

type State = "default" | "focus" | "filled" | "disabled" | "error" | "help";
const STATES: { state: State; label: string }[] = [
  { state: "default", label: "Default (empty)" },
  { state: "focus", label: "Focus (focused by the story's play function)" },
  { state: "filled", label: "Filled" },
  { state: "disabled", label: "Disabled" },
  { state: "error", label: "Error" },
  { state: "help", label: "With help text" },
];

const ToggleDemo = ({ initial, ...rest }: { initial: boolean } & Omit<ToggleProps, "checked" | "onChange">) => {
  const [on, setOn] = useState(initial);
  return <Toggle checked={on} onChange={setOn} {...rest} />;
};

/** One control in one state, wrapped in a Field. */
const Cell = ({ control, state }: { control: ControlName; state: State }) => {
  const filled = state === "filled" || state === "error" || state === "help";
  const fieldProps = {
    label: control === "Toggle" ? "Watch folder" : control === "TextArea" ? "Notes" : control === "Select" ? "Protocol" : "Hostname",
    disabled: state === "disabled",
    error: state === "error" ? (control === "Toggle" ? "Cannot enable without a folder" : "Enter a valid hostname") : undefined,
    help: state === "help" ? "Shown under the control and linked with aria-describedby." : undefined,
  };
  const render = (c: Parameters<Parameters<typeof Field>[0]["children"]>[0]): ReactNode => {
    switch (control) {
      case "TextArea":
        return <TextArea {...c} placeholder="Free text" defaultValue={filled ? "Two lines\nof text" : undefined} />;
      case "Select":
        return (
          <Select {...c} defaultValue={filled ? "https" : ""}>
            <option value="" disabled>
              Choose…
            </option>
            <option value="http">http://</option>
            <option value="https">https://</option>
          </Select>
        );
      case "Toggle": {
        // A switch is a button: it has no `required`; the rest of the wiring applies unchanged.
        const { required: _required, ...wiring } = c;
        return <ToggleDemo initial={filled} {...wiring} />;
      }
      default:
        return <Input {...c} placeholder="localhost" defaultValue={filled ? "airdcpp.local" : undefined} />;
    }
  };
  return <Field {...fieldProps}>{render}</Field>;
};

export const StatesGrid = ({ control }: { control: Exclude<ControlName, "Field"> }) => (
  <div>
    <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">{NOTE} Status: approved 2026-12-15.</p>
    <div className="grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
      {STATES.map(({ state, label }) => (
        <div key={state} data-state={state}>
          <p className="mb-2 font-hasklig text-xs text-slate-400">{label}</p>
          <Cell control={control} state={state} />
        </div>
      ))}
    </div>
  </div>
);

/** Field wrapper states: label, required, source badges, help, error. */
export const FieldGrid = () => {
  return (
    <div>
      <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
        {NOTE} Field = label + control + help + error + a source badge slot (db / env / default, or any custom badge). Status: approved 2026-12-15.
      </p>
      <div className="grid max-w-3xl grid-cols-1 gap-6 sm:grid-cols-2">
        <div data-state="default">
          <Field label="Hostname" source="db">{(c) => <Input {...c} defaultValue="airdcpp.local" />}</Field>
        </div>
        <div data-state="focus">
          <Field label="Port (focused)" source="default" help="Default 5600.">{(c) => <Input {...c} defaultValue="5600" />}</Field>
        </div>
        <div>
          <Field label="API key" source="env" disabled help="Set by an environment variable; change it there.">
            {(c) => <Input {...c} type="password" defaultValue="secret-value" />}
          </Field>
        </div>
        <div>
          <Field label="Username" required error="Required">{(c) => <Input {...c} />}</Field>
        </div>
        <div>
          <Field label="Protocol" source="db" help="Help and error together." error="https needs a certificate">
            {(c) => (
              <Select {...c} defaultValue="https">
                <option value="http">http://</option>
                <option value="https">https://</option>
              </Select>
            )}
          </Field>
        </div>
        <div>
          <Field
            label="Custom badge"
            badge={<span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">custom</span>}
          >
            {(c) => <Input {...c} placeholder="Any badge node fits the slot" />}
          </Field>
        </div>
      </div>
    </div>
  );
};

/** Story play function: focus the control inside the cell marked data-state="focus". */
export const focusPlay = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  const el = canvasElement.querySelector<HTMLElement>(
    '[data-state="focus"] input, [data-state="focus"] textarea, [data-state="focus"] select, [data-state="focus"] button',
  );
  el?.focus();
};
