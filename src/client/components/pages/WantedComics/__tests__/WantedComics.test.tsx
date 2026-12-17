import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { WantedComics } from "../WantedComics";
import { actionFirst, bestCandidate, wantTitle, wantedState, wantIdentity, type WantDoc, type WantHit } from "../wanted";

jest.mock("../../../../constants/endpoints", () => ({
  LIBRARY_SERVICE_BASE_URI: "http://core/api/library",
  SEARCH_SERVICE_BASE_URI: "http://core/api/search",
}));
// pretty-bytes ships ESM only, which jest does not transform here.
jest.mock("pretty-bytes", () => ({ __esModule: true, default: (n: number) => `${n / 1e6} MB` }));
jest.mock("axios", () => ({ __esModule: true, default: { post: jest.fn() } }));
const post = axios.post as jest.Mock;

const want = (wanted: Partial<NonNullable<WantDoc["wanted"]>> = {}, format = "issue"): WantDoc => ({
  wanted: { source: "comicvine", volume: { id: 42, name: "Batman" }, issue: { id: 11, issueNumber: "12" }, ...wanted },
  canonicalMetadata: { format: { value: format } },
});
const candidates = [
  { source: "prowlarr", title: "Batman 012 (2012).cbz", size: 50_000_000, seeders: 15, score: 96, id: "c1" },
  { source: "dc++", title: "Batman 12.cbr", size: 40_000_000, score: 79, id: "c2" },
];
const found = want({ lastSearch: { outcome: "found", candidates } });

describe("wantedState", () => {
  it.each<[string, WantDoc, string]>([
    ["no search yet", want(), "Waiting"],
    ["outcome none", want({ lastSearch: { outcome: "none", candidates: [] } }), "Searched: nothing found"],
    ["outcome none with zero-score candidates", want({ lastSearch: { outcome: "none", candidates } }), "Searched: nothing found"],
    ["outcome error", want({ lastSearch: { outcome: "error" } }), "Search error"],
    ["candidates, no download", found, "Found, pick one"],
    ["download recorded", want({ lastSearch: { outcome: "found", candidates }, download: { kind: "torrent", id: "ab" } }), "Downloading"],
    ["download failed", want({ download: { kind: "dc++", id: "7", error: "Import failed" } }), "Needs attention"],
  ])("%s", (_name, doc, state) => expect(wantedState(doc)).toBe(state));

  it("a want without a wanted subdocument is waiting", () => expect(wantedState({})).toBe("Waiting"));
});

describe("wantIdentity", () => {
  it("builds the core want identity from the record, kind from canonicalMetadata.format", () =>
    expect(wantIdentity(want({}, "trade"))).toEqual({
      source: "comicvine", kind: "trade", volume: { id: 42, name: "Batman" }, issue: { id: 11, issueNumber: "12" }, locgId: undefined,
    }));
});

const hit = (_id: string, _source: WantDoc): WantHit => ({ _id, _source });
const renderWith = (hits: WantHit[]) => {
  post.mockImplementation(async (url: string) =>
    url.endsWith("/searchIssue") ? { data: { hits: { hits } } } : { data: { state: "removed" } },
  );
  return render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <WantedComics />
    </QueryClientProvider>,
  );
};
const row = async (title: string) => (await screen.findByText(title)).closest("li") as HTMLElement;

beforeEach(() => post.mockReset());

describe("wantTitle", () => {
  it("adds the issue number to a volume name, but not to a LoCG name that has it", () => {
    expect(wantTitle(want())).toBe("Batman #12");
    expect(wantTitle({ wanted: { source: "locg", issue: { id: 7, issueNumber: "12" } }, sourcedMetadata: { locg: { name: "Batman #12" } } })).toBe("Batman #12");
    expect(wantTitle({})).toBe("Untitled");
  });
});

describe("bestCandidate", () => {
  it("picks the top score, and none when no candidate has one", () => {
    expect(bestCandidate(candidates)?.id).toBe("c1");
    expect(bestCandidate([{ source: "dc++", title: "a" }, { source: "dc++", title: "b" }])).toBeUndefined();
  });
});

describe("actionFirst", () => {
  const h = (id: string, doc: WantDoc): WantHit => ({ _id: id, _source: doc });
  it("puts pick, attention and downloading rows first, keeping the order within a group", () => {
    const rows = [
      h("wait1", want()),
      h("dl", want({ download: { kind: "torrent", id: "x" } })),
      h("wait2", want()),
      h("bad", want({ download: { kind: "dc++", id: "7", error: "x" } })),
      h("pick", found),
    ];
    expect(actionFirst(rows).map((r) => r._id)).toEqual(["pick", "bad", "dl", "wait1", "wait2"]);
  });
});

describe("Wanted page", () => {
  it("shows an empty state when nothing is wanted", async () => {
    renderWith([]);
    expect(await screen.findByText("Nothing wanted yet")).toBeInTheDocument();
  });

  it("shows each want with its kind and state, and a failed download's message", async () => {
    renderWith([
      hit("a", want()),
      hit("b", { ...want({ volume: { id: 5, name: "Saga" }, issue: null }, "series") }),
      hit("c", want({ volume: { id: 9, name: "Hulk" }, download: { kind: "dc++", id: "7", error: "File not found after completion" } })),
    ]);
    const a = within(await row("Batman #12"));
    expect(a.getByText("Issue")).toBeInTheDocument();
    expect(a.getByText("Waiting")).toBeInTheDocument();
    expect(within(await row("Saga")).getByText("Series")).toBeInTheDocument();
    const c = within(await row("Hulk #12"));
    expect(c.getByText("Needs attention")).toBeInTheDocument();
    expect(c.getByText("File not found after completion")).toBeInTheDocument();
  });

  it("Found, pick one lists the candidates, marks the best, and Pick calls pickWantedCandidate", async () => {
    renderWith([hit("a", found)]);
    await userEvent.click(await screen.findByRole("button", { name: "Show 2 candidates" }));
    const list = within(screen.getByRole("list", { name: "Candidates for Batman #12" }));
    const items = list.getAllByRole("listitem");
    expect(within(items[0]).getByText("Best match")).toBeInTheDocument();
    expect(within(items[0]).getByText(/Prowlarr · 50 MB · 15 seeders · score 96/)).toBeInTheDocument();
    expect(within(items[1]).queryByText("Best match")).toBeNull();

    await userEvent.click(within(items[1]).getByRole("button", { name: "Pick" }));
    expect(post).toHaveBeenCalledWith("http://core/api/library/pickWantedCandidate", {
      source: "comicvine", kind: "issue", volume: { id: 42, name: "Batman" }, issue: { id: 11, issueNumber: "12" },
      locgId: undefined, candidateId: "c2",
    });
    expect(await screen.findByText("Downloading")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: /Candidates/ })).toBeNull();
  });

  it("a failed pick shows a danger Alert and keeps the list", async () => {
    renderWith([hit("a", found)]);
    post.mockImplementation(async (url: string) => {
      if (url.endsWith("/searchIssue")) return { data: { hits: { hits: [hit("a", found)] } } };
      throw new Error("No such candidate on this want");
    });
    await userEvent.click(await screen.findByRole("button", { name: "Show 2 candidates" }));
    const list = within(screen.getByRole("list", { name: "Candidates for Batman #12" }));
    await userEvent.click(list.getAllByRole("button", { name: "Pick" })[0]);
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Could not start the download");
    expect(alert).toHaveTextContent("No such candidate on this want");
    expect(screen.getByText("Found, pick one")).toBeInTheDocument();
  });

  it("Remove from wanted calls unmarkWanted and drops the row", async () => {
    renderWith([hit("a", want()), hit("b", want({ volume: { id: 9, name: "Hulk" } }))]);
    await userEvent.click(within(await row("Batman #12")).getByRole("button", { name: "Remove from wanted" }));
    expect(post).toHaveBeenCalledWith("http://core/api/library/unmarkWanted", expect.objectContaining({ source: "comicvine", kind: "issue", volume: { id: 42, name: "Batman" } }));
    await waitFor(() => expect(screen.queryByText("Batman #12")).toBeNull());
    expect(screen.getByText("Hulk #12")).toBeInTheDocument();
  });

  it("at the 100 cap shows a note and pages with Next, asking core for the next 100", async () => {
    const full = Array.from({ length: 100 }, (_, i) => hit(`w${i}`, want({ volume: { id: i, name: `V${i}` } })));
    renderWith(full);
    expect(await screen.findByText(/Showing 100 wants on this page/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(await screen.findByText("Page 2")).toBeInTheDocument();
    expect(post).toHaveBeenLastCalledWith(expect.stringContaining("/searchIssue"), expect.objectContaining({ pagination: { size: 100, from: 100 } }));
  });

  it("shows no pager or note under the cap", async () => {
    renderWith([hit("a", want())]);
    await screen.findByText("Batman #12");
    expect(screen.queryByRole("button", { name: "Next page" })).toBeNull();
    expect(screen.queryByText(/Showing 100/)).toBeNull();
  });
});
