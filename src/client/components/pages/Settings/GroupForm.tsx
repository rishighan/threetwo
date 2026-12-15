import React, { useRef, useState } from "react";
import type { FormApi } from "final-form";
import { Form, Field } from "react-final-form";
import type {
  ISettingDef,
  ISettingsTestResponse,
  ISettingsValuesResponse,
} from "threetwo-ui-typings";
import { SettingsApiError } from "./api";
import { buildPatch, isModified, stripEnvHint } from "./logic";
import { TextField } from "./fields/TextField";
import { SecretField } from "./fields/SecretField";
import { NumberField } from "./fields/NumberField";
import { ToggleField } from "./fields/ToggleField";
import { SelectField } from "./fields/SelectField";
import { DurationField } from "./fields/DurationField";
import { ListField } from "./fields/ListField";
import { Button, Pill, Icon } from "../../ui/primitives";
import { Field as UIField, Input, SourceBadge, Toggle } from "../../ui/forms";
import { border, status, surface, text } from "../../ui/foundations";

/** Read-only rows are shown as a disabled control; this is the tooltip and the screen-reader description. */
const READ_ONLY_HINT = "Read-only: this setting can't be changed here.";

const divider = "divide-slate-200 dark:divide-slate-700";

export interface GroupFormProps {
  defs: ISettingDef[];
  values: ISettingsValuesResponse;
  onSave(patch: Record<string, unknown>): Promise<void>;
  onTest?(): Promise<ISettingsTestResponse>;
  onReload?: () => void;
  /** Extra badge text per setting key (e.g. "missing"). */
  badges?: Record<string, string>;
  /**
   * Show each row's environment variable name (`def.env`, monospace) as its label instead of the human
   * label, which moves to a tooltip. The env source pill is then redundant and is not rendered. Rows without
   * `def.env` keep their human label.
   */
  labelByEnv?: boolean;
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

export const GroupForm = ({ defs, values, onSave, onTest, onReload, badges, labelByEnv }: GroupFormProps): React.ReactElement => {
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

  const editable = rendered.filter((d) => !d.readOnly);
  const restartRows = editable.filter((d) => d.apply === "restart");
  const restartNotice =
    restartRows.length === 0
      ? null
      : restartRows.length === editable.length
        ? "Changes to this group take effect after the service restarts."
        : `Changing ${
            restartRows.length > 4
              ? `${restartRows.slice(0, 3).map((d) => d.label).join(", ")} and ${restartRows.length - 3} more`
              : restartRows.map((d) => d.label).join(", ")
          } takes effect after the service restarts.`;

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
        <form onSubmit={handleSubmit}>
          {conflict && (
            <div role="alert" className={`mb-4 flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 text-sm ${status.danger}`}>
              <Icon icon="icon-[solar--danger-triangle-bold-duotone]" className="shrink-0" />
              <span className="flex-1">Settings changed elsewhere, reload</span>
              {onReload && (
                <Button
                  size="sm"
                  icon="icon-[solar--refresh-bold-duotone]"
                  onClick={() => {
                    discardPending();
                    onReload();
                  }}
                >
                  Reload
                </Button>
              )}
            </div>
          )}
          {message && (
            <div role="alert" className={`mb-4 rounded-lg px-4 py-3 text-sm ${status.danger}`}>
              {message}
            </div>
          )}
          {restartNotice && (
            <p
              role="note"
              data-testid="restart-notice"
              className={`mb-4 flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${status.info}`}
            >
              <Icon icon="icon-[solar--info-circle-bold-duotone]" size="sm" className="shrink-0" />
              <span>{restartNotice}</span>
            </p>
          )}
          <div className={`divide-y ${divider}`}>
          {rendered.map((def) => {
            const view = values.values[def.key];
            const parent = def.dependsOn
              ? def.dependsOn.key in values.values && !defs.some((d) => d.key === def.dependsOn!.key)
                ? values.values[def.dependsOn.key]?.value
                : (form as Record<string, unknown>)[enc(def.dependsOn.key)] ??
                  values.values[def.dependsOn.key]?.value
              : undefined;
            const depOff = !!def.dependsOn && parent !== def.dependsOn.equals;
            const disabled = !!def.readOnly || depOff;
            const Comp = plainField(def) as React.ComponentType<any>;
            const errText = rowErrors[def.key] ?? listErrors[def.key];
            const pendingReset = resets.includes(def.key);
            return (
              <div
                key={def.key}
                data-testid={`row-${def.key}`}
                data-setting-key={def.key}
                tabIndex={-1}
                className="scroll-mt-24 py-4 first:pt-0 last:pb-0 focus:outline-none"
              >
                <UIField
                  label={
                    labelByEnv && def.env ? (
                      <span className="font-hasklig" title={def.label}>
                        {def.env}
                      </span>
                    ) : (
                      def.label
                    )
                  }
                  help={labelByEnv && def.env ? stripEnvHint(def.help, def.env) : def.help}
                  error={errText ? <span role="alert">{errText}</span> : undefined}
                  disabled={disabled}
                  badge={
                    <>
                      {!(labelByEnv && def.env) && <SourceBadge source={view?.source ?? "default"} envKey={def.env} />}
                      {pendingReset && <Pill tone="info">will reset on save</Pill>}
                      {badges?.[def.key] && <Pill tone="danger">{badges[def.key]}</Pill>}
                    </>
                  }
                >
                  {(wiring) =>
                    def.readOnly && def.type !== "secret" ? (
                      <div title={READ_ONLY_HINT}>
                        {def.type === "boolean" ? (
                          <Toggle
                            id={wiring.id}
                            checked={!!view?.value}
                            onChange={() => undefined}
                            disabled
                            aria-describedby={`${wiring.id}-ro`}
                          />
                        ) : (
                          <Input
                            id={wiring.id}
                            value={String(view?.value ?? "")}
                            readOnly
                            disabled
                            aria-describedby={[wiring["aria-describedby"], `${wiring.id}-ro`].filter(Boolean).join(" ")}
                            className={def.type === "path" ? "font-hasklig" : undefined}
                          />
                        )}
                        <span id={`${wiring.id}-ro`} className="sr-only">
                          {READ_ONLY_HINT}
                        </span>
                      </div>
                    ) : (
                      <Field name={enc(def.key)} parse={(v: unknown) => v}>
                        {({ input }) =>
                          def.type === "secret" ? (
                            <SecretField
                              key={secretEpoch}
                              errorId={errText ? `${wiring.id}-error` : undefined}
                              describedBy={wiring["aria-describedby"]}
                              id={wiring.id}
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
                              errorId={errText ? `${wiring.id}-error` : undefined}
                              describedBy={wiring["aria-describedby"]}
                              {...(def.type === "list"
                                ? {
                                    onError: (m: string | null) =>
                                      setListErrors((e) => {
                                        const { [def.key]: _, ...rest } = e;
                                        return m ? { ...rest, [def.key]: m } : rest;
                                      }),
                                  }
                                : {})}
                              id={wiring.id}
                              def={def}
                              value={input.value === "" && def.type === "boolean" ? false : input.value}
                              onChange={input.onChange}
                              disabled={disabled}
                            />
                          )
                        }
                      </Field>
                    )
                  }
                </UIField>
              </div>
            );
          })}
          </div>
          {panelOwned.map((def) => (
            <p
              key={def.key}
              data-testid={`panel-pointer-${def.key}`}
              className={`mt-4 flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${status.info}`}
            >
              <Icon icon="icon-[solar--info-circle-bold-duotone]" size="sm" className="shrink-0" />
              <span>
                {def.label}: edited in the {PANEL_OWNED_KEYS[def.key]} panel.
              </span>
            </p>
          ))}
          <div className={`mt-6 flex flex-wrap items-center gap-3 border-t pt-4 ${border.base}`}>
            <Button
              type="submit"
              variant="primary"
              icon="icon-[solar--diskette-bold-duotone]"
              disabled={conflict}
              loading={submitting}
            >
              {submitting ? "Saving…" : "Save"}
            </Button>
            {modified.length > 0 && (
              <Button icon="icon-[solar--restart-bold-duotone]" onClick={() => setResets(modified.map((d) => d.key))}>
                Reset group
              </Button>
            )}
            {onTest && (
              <Button icon="icon-[solar--plug-circle-bold-duotone]" onClick={runTest}>
                Test
              </Button>
            )}
          </div>
          {testResult && (
            <p
              role="status"
              className={`mt-4 flex items-center gap-2 rounded-lg px-4 py-3 text-sm ${testResult.ok ? status.success : status.danger}`}
            >
              <Icon
                icon={testResult.ok ? "icon-[solar--check-circle-bold-duotone]" : "icon-[solar--close-circle-bold-duotone]"}
                size="sm"
              />
              <span>{testResult.message}</span>
            </p>
          )}
        </form>
        );
      }}
    />
  );
};

export default GroupForm;
