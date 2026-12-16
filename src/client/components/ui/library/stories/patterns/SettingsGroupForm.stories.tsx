import type { Meta, StoryObj } from "@storybook/react";
import { SecretField } from "../../../../pages/Settings/fields/SecretField";
import React from "react";
import type { ISettingDef, ISettingsValuesResponse } from "threetwo-ui-typings";
import { Field, Input, Select } from "../../../forms";
import { border, surface } from "../../../foundations";
import { GroupForm } from "../../../../pages/Settings/GroupForm";
import { patternMeta } from "./patternMeta";

const meta: Meta = {
  title: "Patterns/Settings group form",
  tags: ["patterns", "autodocs"],
  ...patternMeta({
    intro:
      "A settings group is one card holding Field rows, an optional restart notice and a group bar (Save, Reload, Test). Built only from Field, Input, Select, Toggle, Button and Pill; the live page is under Pages / Settings.",
    useWhen: [
      "Any group of related settings that save together.",
      "A row whose value is forced by the environment: label, then the key badge beside it, help below, error under the control.",
      "A group where some rows need a restart: show ONE restart notice for the group, not one per row.",
    ],
    dont: [
      "Don't add a badge for `db` or `default` values; only the env key badge exists.",
      "Don't add a reset button per row; the group bar is the only place for actions.",
      "Don't make rows wider than 42rem or number/select controls full width.",
      "Don't style the notice or errors with raw colours; use `foundations.status`.",
    ],
  }),
};
export default meta;
type Story = StoryObj;

const def = (o: Partial<ISettingDef> & { key: string; group: string; label: string }): ISettingDef => ({ type: "string", apply: "live", ...o });

const DEFS: ISettingDef[] = [
  def({ key: "sources.comicvine.apiKey", group: "Metadata sources/ComicVine", label: "ComicVine API key", type: "secret", env: "COMICVINE_API_KEY", test: "comicvine", help: "Used for every ComicVine lookup." }),
  def({ key: "sources.comicvine.rateLimit", group: "Metadata sources/ComicVine", label: "Requests per minute", type: "number", min: 1, max: 200 }),
  def({ key: "acquisition.airdcpp.url", group: "Acquisition/AirDC++", label: "AirDC++ URL", type: "url", apply: "restart" }),
  def({
    key: "acquisition.airdcpp.protocol",
    group: "Acquisition/AirDC++",
    label: "Protocol",
    type: "enum",
    options: [
      { value: "http", label: "HTTP" },
      { value: "https", label: "HTTPS" },
    ],
  }),
];
const VALUES: ISettingsValuesResponse = {
  version: 1,
  values: {
    "sources.comicvine.apiKey": { hasValue: true, source: "env" },
    "sources.comicvine.rateLimit": { value: 60, source: "db" },
    "acquisition.airdcpp.url": { value: "http://airdcpp:5600", source: "db" },
    "acquisition.airdcpp.protocol": { value: "http", source: "default" },
  },
} as ISettingsValuesResponse;

const Card = ({ children }: { children: React.ReactNode }) => (
  <div className={`w-full max-w-2xl rounded-xl border p-6 shadow-sm ${border.base} ${surface.base}`}>{children}</div>
);
const save = async () => undefined;

export const FieldRows: Story = {
  name: "Field row anatomy: label, env-key badge, help, error",
  render: () => (
    <Card>
      <div className="space-y-5">
        <Field label="ComicVine API key" required source="env" envKey="COMICVINE_API_KEY" help="Used for every ComicVine lookup.">
          {(c) => <SecretField id={c.id} def={{ key: "k", type: "secret", label: "ComicVine API key" } as any} value="" onChange={() => undefined} hasValue cleared={false} onClear={() => undefined} />}
        </Field>
        <Field label="Requests per minute" error="Must be at most 200">
          {(c) => (
            <div className="w-40">
              <Input {...c} type="number" defaultValue={250} />
            </div>
          )}
        </Field>
        <Field label="Protocol">
          {(c) => (
            <div className="w-40">
              <Select {...c} defaultValue="http">
                <option value="http">HTTP</option>
                <option value="https">HTTPS</option>
              </Select>
            </div>
          )}
        </Field>
      </div>
    </Card>
  ),
};

export const GroupWithBar: Story = {
  name: "Group with group bar and test button",
  render: () => (
    <Card>
      <GroupForm
        defs={DEFS.filter((d) => d.group.includes("ComicVine"))}
        values={VALUES}
        onSave={save}
        onTest={async () => ({ ok: true, message: "Connected to ComicVine." })}
      />
    </Card>
  ),
};

export const RestartNotice: Story = {
  name: "One restart notice per group",
  render: () => (
    <Card>
      <GroupForm defs={DEFS.filter((d) => d.group.includes("AirDC++"))} values={VALUES} onSave={save} />
    </Card>
  ),
};
