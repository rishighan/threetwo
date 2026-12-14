import React, { useState } from "react";
import { Form, Field } from "react-final-form";
import type {
  ISettingDef,
  ISettingsTestResponse,
  ISettingsValuesResponse,
} from "threetwo-ui-typings";
import { SettingsApiError } from "./api";
import { buildPatch, isModified } from "./logic";
import { TextField } from "./fields/TextField";
import { SecretField } from "./fields/SecretField";
import { NumberField } from "./fields/NumberField";
import { ToggleField } from "./fields/ToggleField";
import { SelectField } from "./fields/SelectField";
import { DurationField } from "./fields/DurationField";
import { ListField } from "./fields/ListField";

export interface GroupFormProps {
  defs: ISettingDef[];
  values: ISettingsValuesResponse;
  onSave(patch: Record<string, unknown>): Promise<void>;
  onTest?(): Promise<ISettingsTestResponse>;
  onReload?: () => void;
}

// Registry keys contain dots, which final-form reads as nested paths.
const enc = (key: string) => key.replace(/\./g, "|");
const decodeValues = (form: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(form).map(([k, v]) => [k.replace(/\|/g, "."), v]));

const plainField = (def: ISettingDef) => {
  switch (def.type) {
    case "number": return NumberField;
    case "boolean": return ToggleField;
    case "enum": return SelectField;
    case "duration": return DurationField;
    case "list": return ListField;
    default: return TextField;
  }
};

export const GroupForm = ({ defs, values, onSave, onTest, onReload }: GroupFormProps): React.ReactElement => {
  const rendered = defs.filter((d) => d.type !== "json");
  const [resets, setResets] = useState<string[]>([]);
  const [clears, setClears] = useState<string[]>([]);
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [testResult, setTestResult] = useState<ISettingsTestResponse | null>(null);

  const initialValues: Record<string, unknown> = {};
  for (const d of rendered) {
    if (d.type === "secret") continue;
    const v = values.values[d.key]?.value;
    if (v !== undefined) initialValues[enc(d.key)] = v;
  }

  const modified = rendered.filter((d) => !d.readOnly && isModified(d, values.values[d.key]));

  const submit = async (form: Record<string, unknown>) => {
    if (conflict) return;
    setRowErrors({});
    setMessage(null);
    const patch = buildPatch(rendered, values.values, decodeValues(form), resets, clears);
    if (Object.keys(patch).length === 0) return;
    try {
      await onSave(patch);
      setResets([]);
      setClears([]);
    } catch (e) {
      if (e instanceof SettingsApiError && e.status === 409) setConflict(true);
      else if (e instanceof SettingsApiError && e.status === 422 && e.errors) setRowErrors(e.errors);
      else setMessage(e instanceof Error ? e.message : "Save failed");
    }
  };

  const runTest = async () => {
    if (!onTest) return;
    try {
      setTestResult(await onTest());
    } catch (e) {
      setTestResult({ ok: false, message: e instanceof Error ? e.message : "Test failed" });
    }
  };

  return (
    <Form
      onSubmit={submit}
      initialValues={initialValues}
      render={({ handleSubmit, values: form }) => (
        <form onSubmit={handleSubmit} className="space-y-4">
          {conflict && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
              Settings changed elsewhere, reload
              {onReload && (
                <button type="button" className="ml-3 underline" onClick={onReload}>
                  Reload
                </button>
              )}
            </div>
          )}
          {message && <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{message}</div>}
          {rendered.map((def) => {
            const view = values.values[def.key];
            const id = `setting-${def.key}`;
            const parent = def.dependsOn
              ? def.dependsOn.key in values.values && !defs.some((d) => d.key === def.dependsOn!.key)
                ? values.values[def.dependsOn.key]?.value
                : (form as Record<string, unknown>)[enc(def.dependsOn.key)] ??
                  values.values[def.dependsOn.key]?.value
              : undefined;
            const depOff = !!def.dependsOn && parent !== def.dependsOn.equals;
            const disabled = !!def.readOnly || depOff;
            const canReset = !def.readOnly && view?.source === "db";
            const Comp = plainField(def);
            return (
              <div key={def.key} data-testid={`row-${def.key}`} className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor={id} className="text-sm font-medium text-gray-900 dark:text-white">
                    {def.label}
                  </label>
                  <span className="rounded bg-gray-100 px-2 text-xs text-gray-700">{view?.source ?? "default"}</span>
                  {def.apply === "restart" && (
                    <span className="rounded bg-amber-100 px-2 text-xs text-amber-800">restart required</span>
                  )}
                  {def.readOnly && <span className="rounded bg-gray-200 px-2 text-xs">read-only</span>}
                  {canReset && (
                    <button
                      type="button"
                      className="text-xs underline"
                      aria-label={`Reset ${def.label}`}
                      onClick={() => setResets((r) => (r.includes(def.key) ? r : [...r, def.key]))}
                    >
                      Reset
                    </button>
                  )}
                  {resets.includes(def.key) && <span className="text-xs">will reset on save</span>}
                </div>
                {def.help && <p className="text-xs text-gray-500">{def.help}</p>}
                {def.readOnly && def.type !== "secret" ? (
                  <p className="text-sm">{String(view?.value ?? "")}</p>
                ) : (
                  <Field name={enc(def.key)} parse={(v: unknown) => v}>
                    {({ input }) =>
                      def.type === "secret" ? (
                        <SecretField
                          id={id}
                          def={def}
                          value={input.value}
                          onChange={input.onChange}
                          disabled={disabled}
                          hasValue={!!view?.hasValue}
                          cleared={clears.includes(def.key)}
                          onClear={(c) =>
                            setClears((l) => (c ? [...l, def.key] : l.filter((k) => k !== def.key)))
                          }
                        />
                      ) : (
                        <Comp
                          id={id}
                          def={def}
                          value={input.value === "" && def.type === "boolean" ? false : input.value}
                          onChange={input.onChange}
                          disabled={disabled}
                        />
                      )
                    }
                  </Field>
                )}
                {rowErrors[def.key] && (
                  <p role="alert" className="text-xs text-red-600">{rowErrors[def.key]}</p>
                )}
              </div>
            );
          })}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={conflict} className="rounded-lg bg-green-500 px-4 py-2 text-white disabled:opacity-50">
              Save
            </button>
            {modified.length > 0 && (
              <button
                type="button"
                className="rounded-lg border px-4 py-2"
                onClick={() => setResets(modified.map((d) => d.key))}
              >
                Reset group
              </button>
            )}
            {onTest && (
              <button type="button" className="rounded-lg border px-4 py-2" onClick={runTest}>
                Test
              </button>
            )}
          </div>
          {testResult && (
            <p
              role="status"
              className={testResult.ok ? "rounded-lg bg-green-50 p-2 text-green-800" : "rounded-lg bg-red-50 p-2 text-red-800"}
            >
              {testResult.message}
            </p>
          )}
        </form>
      )}
    />
  );
};

export default GroupForm;
