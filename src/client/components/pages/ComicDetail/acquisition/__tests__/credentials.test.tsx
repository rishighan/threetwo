import React from "react";
import fs from "fs";
import path from "path";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { AcquisitionPanel } from "../AcquisitionPanel";
import { TorrentSearchPanel } from "../TorrentSearchPanel";
import * as hooks from "../../../Settings/hooks";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("../../../Settings/hooks");
// ESM-only helpers that jest cannot parse.
const mockToast = { error: jest.fn() };
jest.mock("react-toastify", () => ({ toast: { error: (...a: any[]) => mockToast.error(...a) } }));
jest.mock("ellipsize", () => ({ __esModule: true, default: (s: string) => s }));
jest.mock("pretty-bytes", () => ({ __esModule: true, default: (n: number) => String(n) }));

const mockSocket = { on: jest.fn(), off: jest.fn(), emit: jest.fn() };
jest.mock("../../../../../store", () => ({
  useStore: { getState: () => ({ getSocket: () => mockSocket }) },
}));

const axiosMock = axios as unknown as jest.Mock;
const wrap = (ui: React.ReactElement) => (
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    {ui}
  </QueryClientProvider>
);
const bodies = (urlPart: string) =>
  axiosMock.mock.calls.filter(([c]) => String(c.url).includes(urlPart)).map(([c]) => c.data);

beforeEach(() => {
  jest.clearAllMocks();
  (hooks.useSettingsValues as jest.Mock).mockReturnValue({
    data: {
      version: 3,
      values: { "acquisition.airdcpp.hostname": { value: "dc.local", source: "db" } },
    },
  });
  axiosMock.mockImplementation(async (c: any) => {
    if (String(c.url).includes("getHubs")) {
      return { data: [{ hub_url: "adcs://hub", value: "adcs://hub", identity: { name: "Hub" } }] };
    }
    return { data: [] };
  });
});

describe("browser sends no credentials", () => {
  it("Prowlarr search body has no host, port, apiKey or indexerIds", async () => {
    render(wrap(<TorrentSearchPanel issueName="Batman 1" comicObjectId="c1" />));
    await waitFor(() => expect(bodies("/search")).toHaveLength(1));
    const q = bodies("/search")[0].prowlarrQuery;
    for (const k of ["host", "port", "apiKey", "indexerIds"]) expect(q).not.toHaveProperty(k);
    expect(q).toMatchObject({ query: "Batman 1", categories: [7030], type: "search", limit: 100, offset: 0 });
    expect(screen.getByRole("textbox", { name: "Search indexer" })).toHaveValue("Batman 1");
  });

  it("getHubs has an empty body and no settings fetch happens", async () => {
    render(wrap(<AcquisitionPanel comicObjectId="c1" query={{ issue: { name: "Batman 1" } } as any} />));
    await waitFor(() => expect(bodies("getHubs")).toHaveLength(1));
    expect(await screen.findByRole("textbox", { name: "Search DC++" })).toBeInTheDocument();
    const body = bodies("getHubs")[0];
    expect(body === undefined || Object.keys(body).length === 0).toBe(true);
    expect(axiosMock.mock.calls.some(([c]) => String(c.url).includes("getAllSettings"))).toBe(false);
  });

  it("does not call getHubs while AirDC++ is unconfigured", async () => {
    (hooks.useSettingsValues as jest.Mock).mockReturnValue({
      data: { version: 1, values: { "acquisition.airdcpp.hostname": { source: "default" } } },
    });
    render(wrap(<AcquisitionPanel comicObjectId="c1" query={{ issue: { name: "Batman 1" } } as any} />));
    await screen.findByText(/No AirDC\+\+ hub configured/);
    expect(bodies("getHubs")).toHaveLength(0);
  });

  it("socket.search is emitted without config", async () => {
    render(wrap(<AcquisitionPanel comicObjectId="c1" query={{ issue: { name: "Batman 1" } } as any} />));
    fireEvent.click(await screen.findByText("Search DC++"));
    await waitFor(() => expect(mockSocket.emit).toHaveBeenCalled());
    const [evt, action, payload] = mockSocket.emit.mock.calls.find(([, a]) => a === "socket.search")!;
    expect(evt).toBe("call");
    expect(payload).not.toHaveProperty("config");
    expect(payload).not.toHaveProperty("host");
    expect(payload.namespace).toBe("/manual");
  });

  it("socket.download is emitted without config", async () => {
    render(wrap(<AcquisitionPanel comicObjectId="c1" query={{ issue: { name: "Batman 1" } } as any} />));
    await screen.findByText("Search DC++");
    const handlers: Record<string, (d: any) => void> = {};
    mockSocket.on.mock.calls.forEach(([n, h]) => (handlers[n] = h));
    handlers.searchResultAdded({
      result: {
        id: "r1", type: { id: "file", str: "cbz" }, name: "Batman 1.cbz",
        slots: { total: 1, free: 1 }, users: { user: { nicks: "n", flags: [] } }, size: 1,
      },
    });
    fireEvent.click(await screen.findByText("Download"));
    const [, , payload] = mockSocket.emit.mock.calls.find(([, a]) => a === "socket.download")!;
    expect(payload).not.toHaveProperty("config");
  });
});

describe("download errors are surfaced", () => {
  const addResult = async () => {
    render(wrap(<AcquisitionPanel comicObjectId="c1" query={{ issue: { name: "Batman 1" } } as any} />));
    await screen.findByText("Search DC++");
    const handlers: Record<string, (d: any) => void> = {};
    mockSocket.on.mock.calls.forEach(([n, h]) => (handlers[n] = h));
    handlers.searchResultAdded({
      result: {
        id: "r1", type: { id: "file", str: "cbz" }, name: "Batman 1.cbz",
        slots: { total: 1, free: 1 }, users: { user: { nicks: "n", flags: [] } }, size: 1,
      },
    });
    fireEvent.click(await screen.findByText("Download"));
    return mockSocket.emit.mock.calls.find(([, a]) => a === "socket.download")!;
  };

  it("shows a toast when the server reports an unconfigured AirDC++", async () => {
    const call = await addResult();
    const ack = call[3];
    ack({ name: "MoleculerClientError", code: 422, type: "NOT_CONFIGURED", message: "AirDC++ not configured (acquisition.airdcpp.hostname)" });
    expect(mockToast.error).toHaveBeenCalledWith(expect.stringContaining("not configured"));
  });

  it("does not toast on success", async () => {
    const call = await addResult();
    call[3](null, { ok: true });
    expect(mockToast.error).not.toHaveBeenCalled();
  });
});

describe("source files are free of credentials", () => {
  const dir = path.join(__dirname, "..");
  for (const f of ["AcquisitionPanel.tsx", "TorrentSearchPanel.tsx", "DownloadsPanel.tsx", "DownloadProgressTick.tsx"]) {
    it(`${f} has no 32-hex string or password literal`, () => {
      const src = fs.readFileSync(path.join(dir, f), "utf8");
      expect(src).not.toMatch(/[0-9a-fA-F]{32}/);
      expect(src).not.toMatch(/["'`]password["'`]/i);
      expect(src).not.toMatch(/password\s*:/i);
    });
  }
});
