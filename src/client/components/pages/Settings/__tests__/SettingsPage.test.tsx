import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { ISettingDef, ISettingsValuesResponse } from "threetwo-ui-typings";
import Settings from "../Settings";
import { CUSTOM_PANELS } from "../customPanels";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("../hooks");
jest.mock("../customPanels", () => {
  const P = (t: string) => () => <div>{t} panel</div>;
  return {
    __esModule: true,
    CUSTOM_PANELS: [
      { id: "Acquisition/AirDC++/Hubs", section: "Acquisition", label: "AirDC++ Hubs", Component: P("hubs") },
      { id: "System/Flush DB", section: "System", label: "Flush DB", Component: P("flush") },
      { id: "System/Service Status", section: "System", label: "Service Status", Component: P("status") },
    ],
  };
});

import * as hooks from "../hooks";

const d = (o: Partial<ISettingDef> & { key: string }): ISettingDef => ({
  group: "General",
  label: o.key,
  type: "string",
  apply: "live",
  ...o,
});
const defs: ISettingDef[] = [
  d({ key: "library.comicsDirectory", group: "Library", label: "Comics dir", type: "path", env: "COMICS_DIRECTORY", readOnly: true }),
  d({ key: "library.userdataDirectory", group: "Library", label: "Userdata dir", type: "path", readOnly: true }),
  d({ key: "sources.metron.username", group: "Metadata sources/Metron", label: "Metron user", test: "metron" }),
  d({ key: "sources.metron.apiKey", group: "Metadata sources/Metron", label: "Metron key", type: "secret", test: "metron" }),
  d({ key: "acquisition.airdcpp.url", group: "Acquisition/AirDC++", label: "AirDC++ URL" }),
  d({ key: "sources.comicvine.key", group: "Metadata sources/ComicVine", label: "CV key" }),
  // As core defines them (utils/settings/defs/acquisition.ts).
  d({ key: "acquisition.autodownload.enabled", group: "Acquisition/Auto-download", label: "Enable auto-download", type: "boolean", default: false }),
  d({
    key: "acquisition.autodownload.minScore", group: "Acquisition/Auto-download", label: "Minimum match score", type: "number",
    default: 80, min: 0, max: 100, help: "Candidates below this score are listed for manual pick.",
  }),
];
const values: ISettingsValuesResponse = {
  version: 12,
  values: {
    "library.comicsDirectory": { value: "/comics", source: "env" },
    "library.userdataDirectory": { value: "/userdata", source: "env" },
    "sources.metron.username": { value: "bob", source: "db" },
    "sources.metron.apiKey": { hasValue: true, source: "db" },
    "acquisition.airdcpp.url": { value: "http://x", source: "default" },
    "sources.comicvine.key": { value: "cv", source: "default" },
    "acquisition.autodownload.enabled": { value: false, source: "default" },
    "acquisition.autodownload.minScore": { value: 80, source: "default" },
  },
};

const patchAsync = jest.fn().mockResolvedValue({});
const testAsync = jest.fn().mockResolvedValue({ ok: true, message: "connected" });
const refetch = jest.fn();
let dirStatus: any;

beforeEach(() => {
  jest.clearAllMocks();
  dirStatus = { comicsDirectory: { exists: true }, userdataDirectory: { exists: true } };
  (hooks.useSettingsRegistry as jest.Mock).mockReturnValue({ data: { version: 99, defs }, isLoading: false });
  (hooks.useSettingsValues as jest.Mock).mockReturnValue({ data: values, isLoading: false, refetch });
  (hooks.usePatchSettings as jest.Mock).mockReturnValue({ mutateAsync: patchAsync });
  (hooks.useTestGroup as jest.Mock).mockReturnValue({ mutateAsync: testAsync });
  (hooks.useDirectoryStatus as jest.Mock).mockImplementation(() => ({ data: dirStatus }));
});

const renderAt = (url = "/settings") =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Settings {...({} as any)} />
    </MemoryRouter>,
  );
const nav = () => screen.getByRole("navigation");

describe("Settings page a11y", () => {
  it("group sections are labelled by their visible heading", () => {
    renderAt("/settings?group=Library");
    const region = screen.getByRole("region", { name: /Library/ });
    const heading = within(region).getByRole("heading", { level: 2 });
    expect(region).toHaveAttribute("aria-labelledby", heading.id);
    expect(region).not.toHaveAttribute("aria-label");
  });

  it("nav group labels are not headings", () => {
    renderAt();
    expect(within(nav()).queryAllByRole("heading")).toHaveLength(0);
    expect(within(nav()).getByText("System")).toBeInTheDocument();
  });
});

describe("Settings page", () => {
  it("nav lists every registry group and every custom panel", () => {
    renderAt();
    const n = within(nav());
    for (const label of ["Library", "Metadata sources", "Metron", "ComicVine"]) {
      expect(n.getByText(label)).toBeInTheDocument();
    }
    for (const p of CUSTOM_PANELS) expect(n.getByText(p.label)).toBeInTheDocument();
  });

  it("nests AirDC++ Hubs under AirDC++ with no duplicate Acquisition eyebrow", () => {
    renderAt();
    const n = within(nav());
    expect(n.getAllByText("Acquisition")).toHaveLength(1);
    expect(n.getAllByText("AirDC++ Hubs")).toHaveLength(1);
    const hubs = n.getByText("AirDC++ Hubs").closest("li") as HTMLElement;
    const parent = n.getByText("AirDC++").closest("li") as HTMLElement;
    expect(parent.contains(hubs)).toBe(true);
    expect(hubs.closest("ul")).toHaveClass("border-l");
    fireEvent.click(n.getByText("AirDC++ Hubs"));
    expect(screen.getByText("hubs panel")).toBeInTheDocument();
    expect(n.getByText("AirDC++ Hubs").closest("button")).toHaveAttribute("aria-current", "page");
  });

  it("selecting a nav item clears active filters", () => {
    renderAt();
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: "metron" } });
    fireEvent.click(screen.getByLabelText(/modified only/i));
    fireEvent.click(within(nav()).getByText("Flush DB"));
    expect(screen.getByText("flush panel")).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/search/i)).toHaveValue("");
    expect(screen.getByLabelText(/modified only/i)).not.toBeChecked();
  });

  it("opens a custom panel from the nav", () => {
    renderAt();
    fireEvent.click(within(nav()).getByText("Flush DB"));
    expect(screen.getByText("flush panel")).toBeInTheDocument();
  });

  it("Library rows are labelled by env key; search still matches the human label", () => {
    renderAt("/settings?group=Library");
    const r = within(screen.getByTestId("row-library.comicsDirectory"));
    expect(r.getByText("COMICS_DIRECTORY")).toHaveClass("font-hasklig");
    expect(r.queryByText("Comics dir")).toBeNull();
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: "comics dir" } });
    expect(screen.getByTestId("row-library.comicsDirectory")).toBeInTheDocument();
    expect(screen.getByTestId("row-library.comicsDirectory")).toHaveTextContent("COMICS_DIRECTORY");
  });

  it("search filters rows across groups", () => {
    renderAt();
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: "metron" } });
    expect(screen.getByTestId("row-sources.metron.username")).toBeInTheDocument();
    expect(screen.getByTestId("row-sources.metron.apiKey")).toBeInTheDocument();
    expect(screen.queryByTestId("row-sources.comicvine.key")).toBeNull();
    expect(screen.queryByTestId("row-library.comicsDirectory")).toBeNull();
    fireEvent.change(screen.getByPlaceholderText(/search/i), { target: { value: "dir" } });
    expect(screen.getByTestId("row-library.comicsDirectory")).toBeInTheDocument();
    expect(screen.queryByTestId("row-sources.metron.username")).toBeNull();
  });

  it("nav items use 14px text", () => {
    renderAt("/settings");
    const item = within(nav()).getByText("Metron").closest("button") as HTMLElement;
    expect(item.className).toContain("text-sm");
    expect(item.className).not.toContain("text-xs");
  });

  it("modified-only hides default/env rows", () => {
    renderAt();
    fireEvent.click(screen.getByLabelText(/modified only/i));
    expect(screen.getByTestId("row-sources.metron.username")).toBeInTheDocument();
    expect(screen.queryByTestId("row-sources.comicvine.key")).toBeNull();
    expect(screen.queryByTestId("row-library.comicsDirectory")).toBeNull();
  });

  it("deep link opens the group and focuses the row", async () => {
    renderAt("/settings?group=Metadata%20sources%2FMetron&key=sources.metron.username");
    const input = within(screen.getByTestId("row-sources.metron.username")).getByRole("textbox");
    await waitFor(() => expect(input).toHaveFocus());
    expect(screen.queryByTestId("row-sources.comicvine.key")).toBeNull();
  });

  it("saves with baseVersion from values.version", async () => {
    renderAt("/settings?group=Metadata%20sources%2FMetron");
    const input = within(screen.getByTestId("row-sources.metron.username")).getByRole("textbox");
    fireEvent.change(input, { target: { value: "alice" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(patchAsync).toHaveBeenCalledWith({
        baseVersion: 12,
        changes: { "sources.metron.username": "alice" },
      }),
    );
  });

  it("renders Acquisition/Auto-download from its defs (Toggle, bounded number with help) and saves both", async () => {
    renderAt("/settings?group=Acquisition%2FAuto-download");
    expect(within(nav()).getByText("Auto-download")).toBeInTheDocument();
    const toggle = within(screen.getByTestId("row-acquisition.autodownload.enabled")).getByRole("switch", { name: "Enable auto-download" });
    expect(toggle).toHaveAttribute("aria-checked", "false");
    const score = within(screen.getByTestId("row-acquisition.autodownload.minScore")).getByRole("spinbutton", { name: "Minimum match score" });
    expect(score).toHaveValue(80);
    expect(score).toHaveAttribute("min", "0");
    expect(score).toHaveAttribute("max", "100");
    expect(score).toHaveAccessibleDescription(expect.stringContaining("listed for manual pick"));
    fireEvent.click(toggle);
    fireEvent.change(score, { target: { value: "70" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(patchAsync).toHaveBeenCalledWith({
        baseVersion: 12,
        changes: { "acquisition.autodownload.enabled": true, "acquisition.autodownload.minScore": 70 },
      }),
    );
  });

  it("wires Test for groups whose defs carry test, using the group path", async () => {
    renderAt("/settings?group=Metadata%20sources%2FMetron");
    fireEvent.click(screen.getByRole("button", { name: "Test" }));
    await waitFor(() => expect(testAsync).toHaveBeenCalledWith({ group: "Metadata sources/Metron" }));
    expect(await screen.findByText("connected")).toBeInTheDocument();
  });

  it("no Test button for groups without test", () => {
    renderAt("/settings?group=Metadata%20sources%2FComicVine");
    expect(screen.queryByRole("button", { name: "Test" })).toBeNull();
  });

  it("shows a missing badge when a directory does not exist", () => {
    dirStatus = { comicsDirectory: { exists: false }, userdataDirectory: { exists: true } };
    renderAt("/settings?group=Library");
    expect(within(screen.getByTestId("row-library.comicsDirectory")).getByText("missing")).toBeInTheDocument();
    expect(within(screen.getByTestId("row-library.userdataDirectory")).queryByText("missing")).toBeNull();
  });
});
