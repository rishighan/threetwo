import React, { useRef, useState } from "react";
import type { FormApi } from "final-form";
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
  /** Extra badge text per setting key (e.g. "missing"). */
  badges?: Record<string, string>;
}

// Registry keys contain dots, which final-form reads as nested paths, so
// fields are registered under index-based names and mapped back to keys.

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

/**
 * Keys edited only in a custom panel. Their values have a shape the generic
 * fields cannot produce (hubs are `{ value, label }` objects), so the generic
 * form shows a pointer instead of a field and never patches them.
 */
export const PANEL_OWNED_KEYS: Record<string, string> = {
  "acquisition.airdcpp.hubs": "AirDC++ Hubs",
};

export const GroupForm = ({ defs, values, onSave, onTest, onReload, badges }: GroupFormProps): React.ReactElement => {
  const rendered = defs.filter((d) => d.type !== "json" && !(d.key in PANEL_OWNED_KEYS));
  const panelOwned = defs.filter((d) => d.key in PANEL_OWNED_KEYS);
  const nameOf: Record<string, string> = {};
  rendered.forEach((d, i) => { nameOf[d.key] = `f${i}`; });
  const enc = (key: string) => nameOf[key];
  const decodeValues = (form: Record<string, unknown>) =>
    Object.fromEntries(rendered.filter((d) => enc(d.key) in form).map((d) => [d.key, form[enc(d.key)]]));
  // Lists holding objects (legacy hubs) are shown read-only and never patched.
  const isObjectList = (d: ISettingDef) => {
    const v = values.values[d.key]?.value;
    return d.type === "list" && Array.isArray(v) && v.some((x) => x !== null && typeof x === "object");
  };
  const patchable = rendered.filter((d) => !isObjectList(d));
  const [resets, setResets] = useState<string[]>([]);
  const [clears, setClears] = useState<string[]>([]);
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [conflict, setConflict] = useState(false);
  const [testResult, setTestResult] = useState<ISettingsTestResponse | null>(null);

  const formRef = useRef<FormApi<Record<string, unknown>> | null>(null);
  const [epoch, setEpoch] = useState(0);
  const [secretEpoch, setSecretEpoch] = useState(0);
  const [listErrors, setListErrors] = useState<Record<string, string>>({});
  const [seenVersion, setSeenVersion] = useState(values.version);
  const discardPending = () => {
    setConflict(false);
    setResets([]);
    setClears([]);
    setRowErrors({});
    setListErrors({});
    setMessage(null);
    setEpoch((n) => n + 1);
  };
  if (seenVersion !== values.version) {
    setSeenVersion(values.version);
    discardPending();
  }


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
    if (Object.keys(listErrors).length > 0) return;
    const patch = buildPatch(patchable, values.values, decodeValues(form), resets, clears);
    if (Object.keys(patch).length === 0) return;
    try {
      await onSave(patch);
      setResets([]);
      setClears([]);
      for (const d of rendered) if (d.type === "secret") formRef.current?.change(enc(d.key), undefined);
      setSecretEpoch((n) => n + 1);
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
      key={epoch}
      onSubmit={submit}
      initialValues={initialValues}
      render={({ handleSubmit, values: form, submitting, form: formApi }) => {
        formRef.current = formApi;
        return (
        <form onSubmit={handleSubmit} className="space-y-4">
          {conflict && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
              Settings changed elsewhere, reload
              {onReload && (
                <button
                  type="button"
                  className="ml-3 underline"
                  onClick={() => {
                    discardPending();
                    onReload();
                  }}
                >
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
            const Comp = plainField(def) as React.ComponentType<any>;
            const errId = `${id}-error`;
            const errText = rowErrors[def.key] ?? listErrors[def.key];
            return (
              <div key={def.key} data-testid={`row-${def.key}`} data-setting-key={def.key} tabIndex={-1} className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <label htmlFor={id} className="text-sm font-medium text-gray-900 dark:text-white">
                    {def.label}
                  </label>
                  <span className="rounded bg-gray-100 px-2 text-xs text-gray-700">{view?.source ?? "default"}</span>
                  {def.apply === "restart" && (
                    <span className="rounded bg-amber-100 px-2 text-xs text-amber-800">restart required</span>
                  )}
                  {def.readOnly && <span className="rounded bg-gray-200 px-2 text-xs">read-only</span>}
                  {badges?.[def.key] && (
                    <span className="rounded bg-red-100 px-2 text-xs text-red-800">{badges[def.key]}</span>
                  )}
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
                          key={secretEpoch}
                          errorId={errText ? errId : undefined}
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
                          errorId={errText ? errId : undefined}
                          {...(def.type === "list"
                            ? {
                                onError: (m: string | null) =>
                                  setListErrors((e) => {
                                    const { [def.key]: _, ...rest } = e;
                                    return m ? { ...rest, [def.key]: m } : rest;
                                  }),
                              }
                            : {})}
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
                {errText && (
                  <p id={errId} role="alert" className="text-xs text-red-600">{errText}</p>
                )}
              </div>
            );
          })}
          {panelOwned.map((def) => (
            <p key={def.key} data-testid={`panel-pointer-${def.key}`} className="text-sm text-gray-600">
              {def.label}: edited in the {PANEL_OWNED_KEYS[def.key]} panel.
            </p>
          ))}
          <div className="flex items-center gap-3">
            <button type="submit" disabled={conflict || submitting} className="rounded-lg bg-green-500 px-4 py-2 text-white disabled:opacity-50">
              {submitting ? "Saving…" : "Save"}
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
        );
      }}
    />
  );
};

export default GroupForm;
