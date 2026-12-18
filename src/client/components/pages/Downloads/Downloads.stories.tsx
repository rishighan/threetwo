/**
 * Downloads page stories. No backend: the react-query cache is seeded, and while a story is shown its GraphQL `Downloads` /
 * `ControlDownload` requests (the 5 second poll and the buttons) are answered with the same rows; other requests pass through.
 * The error story answers with a GraphQL error; the loading story never answers.
 */
import type { Meta, StoryObj } from "@storybook/react";
import React, { ReactNode, useLayoutEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { surface } from "../../ui/foundations";
import { DownloadClient, DownloadStatus, useDownloadsQuery } from "../../../graphql/generated";
import type { DownloadItem } from "./downloads.utils";
import { Downloads } from "./Downloads";

const row = (o: Partial<DownloadItem>): DownloadItem => ({
  id: "torrent:1",
  client: DownloadClient.Torrent,
  name: "Batman 012 (2012) (Digital) (Zone-Empire).cbz",
  status: DownloadStatus.Downloading,
  progress: 0.42,
  size: 58_000_000,
  downloaded: 24_400_000,
  speed: 1_850_000,
  eta: 18,
  comicId: "c1",
  comicTitle: "Batman #12",
  kind: "issue",
  source: "comicvine",
  canPause: true,
  canResume: false,
  canDelete: true,
  ...o,
});

const MIXED: DownloadItem[] = [
  row({}),
  row({ id: "dcpp:1", client: DownloadClient.Dcpp, name: "Saga Vol. 01.cbr", status: DownloadStatus.Queued, progress: 0, downloaded: 0, speed: 0, eta: null, comicTitle: "Saga Vol. 1", kind: "trade", source: "metron", canPause: false }),
  row({ id: "torrent:2", name: "Saga (2012-) complete", status: DownloadStatus.Paused, progress: 0.71, size: 4_200_000_000, downloaded: 2_980_000_000, speed: 0, eta: null, comicId: "c2", comicTitle: "Saga", kind: "series", source: "gcd", canPause: false, canResume: true }),
  row({ id: "torrent:3", name: "The Long Halloween 01-13.cbz", status: DownloadStatus.Completed, progress: 1, downloaded: 812_000_000, size: 812_000_000, comicId: "c3", comicTitle: "Batman: The Long Halloween", kind: "arc", source: "locg", canPause: false }),
  row({ id: "dcpp:2", client: DownloadClient.Dcpp, name: "Unknown share file.cbz", status: DownloadStatus.Failed, progress: 0.08, comicId: null, comicTitle: null, kind: null, source: null, canPause: false, speed: 0, eta: null }),
];

type Answer = DownloadItem[] | "error" | "loading";

/** Answers this page's GraphQL requests while mounted (installed before the page's first fetch); everything else goes to the real fetch. */
const FakeCore = ({ rows, children }: { rows: Answer; children: ReactNode }) => {
  useLayoutEffect(() => {
    const real = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
      const body = typeof init?.body === "string" ? init.body : "";
      if (body.includes("ControlDownload")) return new Response(JSON.stringify({ data: { controlDownload: true } }));
      if (!body.includes("query Downloads")) return real(input, init);
      if (rows === "loading") return new Promise<Response>(() => {});
      return new Response(JSON.stringify(rows === "error" ? { errors: [{ message: "unreachable" }] } : { data: { downloads: rows } }));
    };
    return () => void (globalThis.fetch = real);
  }, [rows]);
  return <>{children}</>;
};

const page = (rows: Answer) => () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  if (Array.isArray(rows)) client.setQueryData(useDownloadsQuery.getKey(), { downloads: rows });
  return (
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <div className={`min-h-[400px] ${surface.appPage}`}>
          <FakeCore rows={rows}>
            <Downloads />
          </FakeCore>
        </div>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

const meta: Meta = { title: "Pages/Downloads", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

export const Mixed: Story = { render: page(MIXED) };
export const Empty: Story = { render: page([]) };
export const Error: Story = { render: page("error") };
export const Loading: Story = { render: page("loading") };
