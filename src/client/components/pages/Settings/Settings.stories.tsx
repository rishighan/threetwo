/**
 * Review stories for the Settings page rebuilt on the approved library (Button, PageHeader, SectionHeading,
 * Spinner, Field, Input, TextArea, Select, Toggle, foundations). No backend: the page's react-query hooks read
 * from a QueryClient seeded with mock registry/values/directory-status data (staleTime Infinity, so nothing fetches).
 */
import type { Meta, StoryObj } from "@storybook/react";
import React, { ReactNode, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { expect, userEvent, within } from "@storybook/test";
import type { ISettingDef, ISettingsValuesResponse } from "threetwo-ui-typings";
import { surface } from "../../ui/foundations";
import { Settings } from "./Settings";
import { GroupForm } from "./GroupForm";
import { SettingsApiError } from "./api";

const def = (o: Partial<ISettingDef> & { key: string; group: string; label: string }): ISettingDef => ({
  type: "string",
  apply: "live",
  ...o,
});

const DEFS: ISettingDef[] = [
  def({ key: "library.comicsDirectory", group: "Library", label: "Comics directory", type: "path", readOnly: true, help: "Set by COMICS_DIRECTORY." }),
  def({ key: "library.userdataDirectory", group: "Library", label: "Userdata directory", type: "path", readOnly: true, help: "Covers, temporary and expanded files." }),
  def({ key: "library.watchFolder", group: "Library", label: "Watch the comics folder", type: "boolean", help: "Import new files as they appear." }),
  def({ key: "library.watchDebounce", group: "Library", label: "Watch debounce", type: "duration", dependsOn: { key: "library.watchFolder", equals: true } }),
  def({ key: "library.extensions", group: "Library", label: "File extensions", type: "list", help: "One per line." }),
  def({ key: "sources.comicvine.apiKey", group: "Metadata sources/ComicVine", label: "ComicVine API key", type: "secret", test: "comicvine" }),
  def({ key: "sources.comicvine.rateLimit", group: "Metadata sources/ComicVine", label: "Requests per minute", type: "number", min: 1, max: 200 }),
  def({ key: "sources.metron.username", group: "Metadata sources/Metron", label: "Metron username", test: "metron" }),
  def({ key: "sources.metron.password", group: "Metadata sources/Metron", label: "Metron password", type: "secret", test: "metron" }),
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
  def({ key: "acquisition.airdcpp.hubs", group: "Acquisition/AirDC++", label: "Hubs", type: "list" }),
];

const VALUES: ISettingsValuesResponse = {
  version: 12,
  values: {
    "library.comicsDirectory": { value: "/comics", source: "env" },
    "library.userdataDirectory": { value: "/userdata", source: "env" },
    "library.watchFolder": { value: true, source: "db" },
    "library.watchDebounce": { value: 2000, source: "default" },
    "library.extensions": { value: [".cbz", ".cbr", ".cb7"], source: "default" },
    "sources.comicvine.apiKey": { hasValue: true, source: "db" },
    "sources.comicvine.rateLimit": { value: 60, source: "db" },
    "sources.metron.username": { value: "reader", source: "db" },
    "sources.metron.password": { hasValue: false, source: "default" },
    "acquisition.airdcpp.url": { value: "http://airdcpp:5600", source: "env" },
    "acquisition.airdcpp.protocol": { value: "http", source: "default" },
    "acquisition.airdcpp.hubs": { value: [], source: "default" },
  },
};

const seededClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity, refetchOnWindowFocus: false, refetchOnMount: false } },
  });
  client.setQueryData(["settings", "registry"], { version: 1, defs: DEFS });
  client.setQueryData(["settings", "values"], VALUES);
  // Userdata directory reported missing, to show the badge.
  client.setQueryData(["settings", "directoryStatus"], {
    comicsDirectory: { exists: true },
    userdataDirectory: { exists: false },
  });
  return client;
};

const Seeded = ({ children }: { children: ReactNode }) => {
  const [client] = useState(seededClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
};

/** Renders the children in light or dark (the `dark` class on a wrapper; the toolbar theme also works). */
const Theme = ({ dark, children }: { dark?: boolean; children: ReactNode }) => (
  <div className={dark ? "dark" : undefined}>
    <div className={`min-h-screen ${surface.page}`}>{children}</div>
  </div>
);

const meta: Meta = {
  title: "Pages/Settings",
  tags: ["page"],
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

const page = (dark?: boolean) => (
  <Theme dark={dark}>
    <Seeded>
      <Settings {...({} as any)} />
    </Seeded>
  </Theme>
);

export const PageLight: Story = { name: "Page (light)", render: () => page() };
export const PageDark: Story = { name: "Page (dark)", render: () => page(true), globals: { theme: "dark" } };

const groupDefs = DEFS.filter((d) => d.group === "Library" || d.group.startsWith("Metadata sources/ComicVine"));
const save = async () => {
  await new Promise((r) => setTimeout(r, 600));
};
const group = (dark?: boolean, onSave: (p: Record<string, unknown>) => Promise<void> = save) => (
  <Theme dark={dark}>
    <div className="mx-auto max-w-3xl p-8">
      <div className={`rounded-xl border p-6 shadow-sm border-slate-200 dark:border-slate-700 ${surface.base}`}>
        <GroupForm
          defs={groupDefs}
          values={VALUES}
          badges={{ "library.userdataDirectory": "missing" }}
          onSave={onSave}
          onReload={() => undefined}
          onTest={async () => ({ ok: true, message: "Connected to ComicVine." })}
        />
      </div>
    </div>
  </Theme>
);

export const GroupFormLight: Story = { name: "Group form (light)", render: () => group() };
export const GroupFormDark: Story = { name: "Group form (dark)", render: () => group(true), globals: { theme: "dark" } };

export const GroupFormLibraryEnvLabels: Story = {
  name: "Group form: Library (env keys as labels)",
  render: () => (
    <Theme>
      <div className="mx-auto max-w-3xl p-8">
        <div className={`rounded-xl border p-6 shadow-sm border-slate-200 dark:border-slate-700 ${surface.base}`}>
          <GroupForm
            labelByEnv
            defs={DEFS.filter((d) => d.group === "Library").map((d, i) => (i < 2 ? { ...d, env: i ? "USERDATA_DIRECTORY" : "COMICS_DIRECTORY" } : d))}
            values={VALUES}
            onSave={save}
          />
        </div>
      </div>
    </Theme>
  ),
};

export const GroupFormRestartNotice: Story = {
  name: "Group form: restart notice",
  render: () => (
    <Theme>
      <div className="mx-auto max-w-3xl p-8">
        <div className={`rounded-xl border p-6 shadow-sm border-slate-200 dark:border-slate-700 ${surface.base}`}>
          <GroupForm defs={DEFS.filter((d) => d.group === "Acquisition/AirDC++")} values={VALUES} onSave={save} />
        </div>
      </div>
    </Theme>
  ),
};

export const GroupFormErrors: Story = {
  name: "Group form: row error (422)",
  render: () =>
    group(false, async (patch) => {
      if ("sources.comicvine.rateLimit" in patch) {
        throw new SettingsApiError("bad", 422, { errors: { "sources.comicvine.rateLimit": "Must be at most 200" } });
      }
      throw new SettingsApiError("conflict", 409, { currentVersion: 13 });
    }),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const rate = c.getByLabelText("Requests per minute");
    await userEvent.clear(rate);
    await userEvent.type(rate, "150");
    await userEvent.click(c.getByRole("button", { name: "Save" }));
    await expect(await c.findByText("Must be at most 200")).toBeVisible();
    await expect(rate).toHaveAttribute("aria-invalid", "true");
  },
};
