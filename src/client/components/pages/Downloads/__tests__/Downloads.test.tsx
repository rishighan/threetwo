import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const useDownloadsQuery = Object.assign(jest.fn(), { getKey: () => ["Downloads"] });
const mutate = jest.fn();
const mutation = { mutate, isPending: false, isError: false, variables: undefined as unknown };
let mutationOptions: { onSettled?: () => void } = {};
jest.mock("../../../../graphql/generated", () => ({
  ...jest.requireActual("../../../../graphql/generated"),
  useDownloadsQuery,
  useControlDownloadMutation: (o: typeof mutationOptions) => ((mutationOptions = o), mutation),
}));

import { Downloads } from "../Downloads";
import { actionsFor, downloadFacts, formatBytes, formatEta, formatSpeed, percent, sourceKey, type DownloadItem } from "../downloads.utils";
import { DownloadAction, DownloadClient, DownloadStatus } from "../../../../graphql/generated";

const item = (o: Partial<DownloadItem> = {}): DownloadItem => ({
  id: "torrent:abc",
  client: DownloadClient.Torrent,
  name: "Batman 012 (2012).cbz",
  status: DownloadStatus.Downloading,
  progress: 0.4,
  size: 300_000_000,
  downloaded: 120_000_000,
  speed: 2_100_000,
  eta: 180,
  comicId: "c1",
  comicTitle: "Batman #12",
  kind: "issue",
  source: "comicvine",
  canPause: true,
  canResume: false,
  canDelete: true,
  ...o,
});

describe("downloads.utils", () => {
  it.each([
    [undefined, undefined],
    [0, "0 B"],
    [999, "999 B"],
    [1500, "1.5 kB"],
    [120_000_000, "120 MB"],
    [1_500_000_000, "1.5 GB"],
  ])("formatBytes(%p) = %p", (n, out) => expect(formatBytes(n)).toBe(out));

  it("formatSpeed is per second and empty when not moving", () => {
    expect(formatSpeed(2_100_000)).toBe("2.1 MB/s");
    expect(formatSpeed(0)).toBeUndefined();
    expect(formatSpeed(null)).toBeUndefined();
  });

  it.each([
    [null, undefined],
    [45, "45 s left"],
    [180, "3 min left"],
    [7500, "2 h 5 min left"],
    [3 * 86400, "3 d left"],
  ])("formatEta(%p) = %p", (s, out) => expect(formatEta(s)).toBe(out));

  it("percent clamps and rounds", () => {
    expect([percent(-1), percent(0.404), percent(2)]).toEqual([0, 40, 100]);
  });

  it("downloadFacts: sizes always, speed and ETA only while downloading", () => {
    expect(downloadFacts(item())).toBe("120 MB of 300 MB · 2.1 MB/s · 3 min left");
    expect(downloadFacts(item({ status: DownloadStatus.Paused }))).toBe("120 MB of 300 MB");
    expect(downloadFacts(item({ downloaded: null, speed: null, eta: null }))).toBe("300 MB");
  });

  it("actionsFor follows the canX flags in Pause, Resume, Delete order", () => {
    expect(actionsFor(item())).toEqual([DownloadAction.Pause, DownloadAction.Delete]);
    expect(actionsFor(item({ canPause: false, canResume: true, canDelete: false }))).toEqual([DownloadAction.Resume]);
  });

  it("sourceKey keeps the four providers only", () => {
    expect(sourceKey("metron")).toBe("metron");
    expect(sourceKey("prowlarr")).toBeUndefined();
    expect(sourceKey(null)).toBeUndefined();
  });
});

const queryClient = new QueryClient();
const renderPage = (result: object) => {
  useDownloadsQuery.mockReturnValue({ data: undefined, isLoading: false, isError: false, ...result });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Downloads />
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

beforeEach(() => {
  mutate.mockReset();
  Object.assign(mutation, { isPending: false, isError: false, variables: undefined });
});

describe("Downloads page", () => {
  it("polls the downloads query every 5 seconds", () => {
    renderPage({ data: { downloads: [] } });
    expect(useDownloadsQuery).toHaveBeenCalledWith(undefined, { refetchInterval: 5000 });
  });

  it("shows skeletons while loading, the empty state when none, a fixed error message on failure", () => {
    const { unmount } = renderPage({ isLoading: true });
    expect(screen.getByLabelText("Loading downloads")).toHaveAttribute("aria-busy", "true");
    unmount();
    const empty = renderPage({ data: { downloads: [] } });
    expect(screen.getByText("No downloads")).toBeInTheDocument();
    empty.unmount();
    renderPage({ isError: true, error: new Error("Failed to fetch: secret=hunter2") });
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load downloads");
    expect(screen.queryByText(/hunter2/)).toBeNull();
  });

  it("lists a torrent with its comic link, kind, source, client, status, progress and facts", () => {
    renderPage({ data: { downloads: [item()] } });
    const row = within(screen.getByRole("list", { name: "Downloads" })).getByRole("listitem");
    expect(within(row).getByText("Batman 012 (2012).cbz")).toBeInTheDocument();
    expect(within(row).getByRole("link", { name: "Batman #12" })).toHaveAttribute("href", "/comic/details/c1");
    expect(within(row).getByText("Issue")).toBeInTheDocument();
    expect(within(row).getByRole("img", { name: "ComicVine" })).toBeInTheDocument();
    expect(within(row).getByText("Torrent")).toBeInTheDocument();
    expect(within(row).getByText("Downloading")).toBeInTheDocument();
    expect(within(row).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "40");
    expect(within(row).getByText("40% · 120 MB of 300 MB · 2.1 MB/s · 3 min left")).toBeInTheDocument();
  });

  it("a DC++ download without a want shows no comic link, kind or source", () => {
    renderPage({ data: { downloads: [item({ id: "dcpp:7", client: DownloadClient.Dcpp, comicId: null, comicTitle: null, kind: null, source: null })] } });
    expect(screen.getByText("DC++")).toBeInTheDocument();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByText("Issue")).toBeNull();
  });

  it("Pause and Resume call controlDownload; the query is invalidated when it settles", async () => {
    renderPage({ data: { downloads: [item(), item({ id: "torrent:def", name: "Other", canPause: false, canResume: true })] } });
    await userEvent.click(screen.getByRole("button", { name: "Pause" }));
    expect(mutate).toHaveBeenCalledWith({ id: "torrent:abc", action: DownloadAction.Pause, deleteFiles: false });
    await userEvent.click(screen.getByRole("button", { name: "Resume" }));
    expect(mutate).toHaveBeenLastCalledWith({ id: "torrent:def", action: DownloadAction.Resume, deleteFiles: false });
    const invalidate = jest.spyOn(queryClient, "invalidateQueries");
    mutationOptions.onSettled?.();
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ["Downloads"] });
  });

  it("Delete asks first; a torrent offers 'Also delete files'", async () => {
    renderPage({ data: { downloads: [item()] } });
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(mutate).not.toHaveBeenCalled();
    const confirm = screen.getByRole("group", { name: "Delete Batman 012 (2012).cbz" });
    await userEvent.click(within(confirm).getByLabelText("Also delete files"));
    await userEvent.click(within(confirm).getByRole("button", { name: "Delete" }));
    expect(mutate).toHaveBeenCalledWith({ id: "torrent:abc", action: DownloadAction.Delete, deleteFiles: true });
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("a DC++ delete has no files choice; Cancel closes the confirmation", async () => {
    renderPage({ data: { downloads: [item({ id: "dcpp:7", client: DownloadClient.Dcpp, canPause: false })] } });
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.queryByLabelText("Also delete files")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("buttons are disabled while a control is pending; a failure shows a fixed message", () => {
    Object.assign(mutation, { isPending: true });
    const { unmount } = renderPage({ data: { downloads: [item()] } });
    expect(screen.getByRole("button", { name: "Pause" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
    unmount();
    Object.assign(mutation, { isPending: false, isError: true, variables: { id: "torrent:abc", action: DownloadAction.Pause } });
    renderPage({ data: { downloads: [item()] } });
    expect(screen.getByRole("alert")).toHaveTextContent("Could not pause this download. Try again.");
  });
});
