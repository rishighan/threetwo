import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, useLocation } from "react-router-dom";
import axios from "axios";
import { Search } from "../Search";
import { hasNextPage, toWant, type SearchHit } from "../search.api";

const mockSearch = jest.fn();
jest.mock("../../../../graphql/fetcher", () => ({ fetcher: (_q: string, vars: unknown) => () => mockSearch(vars) }));
jest.mock("../../../../constants/endpoints", () => ({ LIBRARY_SERVICE_BASE_URI: "http://core/api/library" }));
jest.mock("axios", () => ({ __esModule: true, default: { post: jest.fn() } }));
const post = axios.post as jest.Mock;

const issue: SearchHit = {
  source: "comicvine", kind: "issue", ids: { comicvine: 11, metron: 7 }, title: "The Long Halloween", issueNumber: "12",
  year: 2012, coverDate: "2012-10-01", publisher: "DC Comics", format: "issue", volume: { id: 42, name: "Batman" },
  image: "x.jpg", url: "https://cv/issue/11", raw: { comicvine: { id: 11 }, metron: { id: 7 } }, owned: false, wanted: false,
};
const series: SearchHit = {
  source: "metron", kind: "series", ids: { metron: 5 }, title: "Saga", year: 2012, publisher: "Image Comics", format: "series",
  image: "s.jpg", url: "https://metron/series/5", raw: { metron: { id: 5 } }, owned: false, wanted: false,
};
const ok = (hits: SearchHit[], status = [{ source: "comicvine", state: "ok" }]) => ({ search: { hits, status } });

/** The result cards (once loaded): the Results list item around each hit's title. */
const cards = async () => (await screen.findAllByRole("heading", { level: 3 })).map((h) => h.closest("li")!);
const card = async () => (await cards())[0];

const Location = () => <output data-testid="url">{useLocation().search}</output>;
const renderAt = (url = "/search") =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[url]}>
        <Search />
        <Location />
      </MemoryRouter>
    </QueryClientProvider>,
  );

beforeEach(() => {
  mockSearch.mockReset();
  post.mockReset();
});

describe("Search page", () => {
  it("starts with a prompt and no request; typing a query shows cards and puts it in the URL", async () => {
    mockSearch.mockResolvedValue(ok([issue, series]));
    renderAt();
    expect(screen.getByText("Search for a comic")).toBeInTheDocument();
    expect(mockSearch).not.toHaveBeenCalled();

    await userEvent.type(screen.getByRole("textbox", { name: "Search" }), "batman");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));

    expect(await screen.findByRole("heading", { name: "Batman (2012)" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Saga (2012)" })).toBeInTheDocument();
    expect(screen.getByTestId("url")).toHaveTextContent("?q=batman");
    expect(mockSearch).toHaveBeenCalledWith({ q: "batman", kind: "all", sources: ["comicvine", "metron", "gcd"], limit: 20, page: 1 });
  });

  it("centres the search bar, with the search icon button at its right", () => {
    renderAt();
    const form = screen.getByRole("search");
    expect(form).toHaveClass("mx-auto", "max-w-2xl");
    expect(within(form).getByRole("button", { name: "Search" }).querySelector("i")!.className).toContain("solar--magnifer");
  });

  it("Source and Type are multi-selects; empty means all, and the picks live in the URL as badges", async () => {
    mockSearch.mockResolvedValue(ok([issue, series]));
    renderAt("/search?q=batman");
    await screen.findByRole("heading", { name: "Batman (2012)" });
    expect(mockSearch).toHaveBeenLastCalledWith(expect.objectContaining({ kind: "all", sources: ["comicvine", "metron", "gcd"] }));

    await userEvent.click(screen.getByRole("combobox", { name: "Source" }));
    await userEvent.click(await screen.findByRole("option", { name: "Metron" }));
    expect(screen.getByTestId("url")).toHaveTextContent("?q=batman&sources=metron");
    expect(mockSearch).toHaveBeenLastCalledWith(expect.objectContaining({ sources: ["metron"] }));

    await userEvent.click(screen.getByRole("combobox", { name: "Type" }));
    await userEvent.click(await screen.findByRole("option", { name: "Series" }));
    expect(screen.getByTestId("url")).toHaveTextContent("?q=batman&sources=metron&kind=series");
    expect(mockSearch).toHaveBeenLastCalledWith(expect.objectContaining({ kind: "series" }));
    // Each pick is one Badge (the source's logo alone; the kind's glyph and label), not a react-select chip.
    const form = screen.getByRole("search");
    expect(within(form).getAllByRole("img", { name: "Metron" })).toHaveLength(1);
    expect(within(form).queryByText("Metron")).toBeNull();
    expect(within(form).getAllByText("Series")).toHaveLength(1);
    expect(within(form).getByText("Series").parentElement!.querySelector("i")!.className).toContain("solar--library-bold-duotone");
    expect(form.querySelector(".multiValue, [class*=multiValue]")).toBeNull();
    expect(screen.getByRole("combobox", { name: "Type" }).closest("div[class]")!.parentElement).toHaveTextContent("1 selected");

    // A picked option stays in the menu; clicking it removes the badge and the URL value.
    await userEvent.click(screen.getByRole("combobox", { name: "Source" }));
    await userEvent.click(await screen.findByRole("option", { name: "Metron" }));
    expect(screen.getByTestId("url")).toHaveTextContent("?q=batman&kind=series");
    expect(within(form).queryByRole("img", { name: "Metron" })).toBeNull();
  });

  it("several types ask core for all and keep only the picked types", async () => {
    mockSearch.mockResolvedValue(ok([issue, { ...issue, ids: { comicvine: 12 }, format: "trade", volume: { id: 1, name: "Trade" } }, series]));
    renderAt("/search?q=batman&kind=trade,series&sources=gcd,metron");
    await screen.findByRole("heading", { name: "Saga (2012)" });
    expect(mockSearch).toHaveBeenCalledWith(expect.objectContaining({ kind: "all", sources: ["metron", "gcd"] }));
    expect(screen.getByRole("heading", { name: "Trade (2012)" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Batman (2012)" })).toBeNull();
  });

  it("type is the card treatment: an issue is the plain card with # N, a series the stacked card, the publisher is never text", async () => {
    mockSearch.mockResolvedValue(ok([issue, series]));
    renderAt("/search?q=batman");
    const [first, second] = await cards();
    // Carda vertical-2 (the Dashboard's card): the neutral preset for a hit that is neither wanted nor owned.
    expect(first.querySelector(".max-w-64 > div")).toHaveClass("bg-slate-200", "dark:bg-slate-500");
    expect(first.closest("ul")!.className).toContain("minmax(14rem,1fr)");
    for (const c of [first, second]) {
      expect(within(c).queryByText("Issue")).toBeNull();
      expect(within(c).queryByText("Series")).toBeNull();
      expect(within(c).queryByText("TPB")).toBeNull();
    }
    expect(first.querySelectorAll(".rounded-b.bg-slate-900")).toHaveLength(0);
    expect(within(first).getByText("12").parentElement!.querySelector("i")!.className).toContain("solar--hashtag");
    expect(within(first).getByRole("heading", { name: "Batman (2012)" })).toBeInTheDocument();
    expect(second.querySelectorAll(".rounded-b.bg-slate-900")).toHaveLength(3);
    expect(within(second).queryByText("Image Comics")).toBeNull();
    // The series hint is the button's tooltip, not a line under it.
    expect(within(second).getByRole("button", { name: "Mark wanted" })).toHaveAttribute("title", "All issues, including new ones");
    expect(within(second).queryByText("All issues, including new ones")).toBeNull();
  });

  it("no year: no parentheses; no publisher: no second line and no dangling separator", async () => {
    mockSearch.mockResolvedValue(ok([{ ...series, year: null, publisher: null }]));
    renderAt("/search?q=saga");
    const hit = await card();
    expect(within(hit).getByRole("heading", { name: "Saga" })).toBeInTheDocument();
    expect(hit.textContent).not.toMatch(/[()·]/);
  });

  it("a trade is the stacked card with one TPB Badge", async () => {
    mockSearch.mockResolvedValue(ok([{ ...issue, format: "trade" }]));
    renderAt("/search?q=batman");
    const hit = await card();
    expect(within(hit).getByText("TPB").parentElement!.querySelector("i")!.className).toContain("solar--notebook-bold-duotone");
    expect(hit.querySelectorAll(".rounded-b.bg-slate-900")).toHaveLength(3);
    expect(within(hit).queryByText("DC Comics")).toBeNull();
    expect(hit.querySelector("[data-publisher=dc]")).not.toBeNull();
  });

  it("source logos are the size of the Dashboard ComicVine mark (xs, 16px high) and alone", async () => {
    mockSearch.mockResolvedValue(ok([issue]));
    renderAt("/search?q=batman");
    const hit = await card();
    for (const name of ["ComicVine", "Metron"]) {
      expect(within(hit).getByRole("img", { name })).toHaveAttribute("data-mark-size", "xs");
      expect(within(hit).queryByText(name)).toBeNull();
    }
  });

  it("while loading, each result is a card-shaped Skeleton: cover, title, muted line, button", async () => {
    mockSearch.mockReturnValue(new Promise(() => {}));
    renderAt("/search?q=batman");
    const loading = await screen.findAllByLabelText("Loading result");
    expect(loading).toHaveLength(6);
    const blocks = loading[0].querySelectorAll(".max-w-64 > .animate-pulse");
    expect([...blocks].map((b) => b.className.match(/aspect-\S+|h-\S+/)![0])).toEqual(["aspect-[2/3]", "h-4", "h-3", "h-[30px]"]);
  });

  it.each([
    ["wanted", { wanted: true }, "bg-card-wanted"],
    ["owned", { owned: true }, "bg-card-imported"],
    ["owned and wanted", { owned: true, wanted: true }, "bg-card-imported"],
  ])("a %s hit picks Carda's preset", async (_name, flags, preset) => {
    mockSearch.mockResolvedValue(ok([{ ...issue, ...flags }]));
    renderAt("/search?q=batman");
    expect((await card()).querySelector(".max-w-64 > div")).toHaveClass(preset);
  });

  it("a possible match shows its hint Badge", async () => {
    mockSearch.mockResolvedValue(ok([{ ...issue, possibleMatch: ["metron:7"] }]));
    renderAt("/search?q=batman");
    expect(within(await card()).getByText("Possible match")).toBeInTheDocument();
  });

  it("names the sources that had a problem in one warning Alert and still shows the other hits", async () => {
    mockSearch.mockResolvedValue(
      ok([issue], [{ source: "comicvine", state: "ok" }, { source: "metron", state: "timeout" }, { source: "gcd", state: "unconfigured" }]),
    );
    renderAt("/search?q=batman");
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Metron timed out; Grand Comics Database is not configured. Showing results from the other sources.");
    expect(screen.getByRole("heading", { name: "Batman (2012)" })).toBeInTheDocument();
  });

  it("shows a danger Alert when the query fails", async () => {
    mockSearch.mockRejectedValue(new Error("Failed to fetch: boom"));
    renderAt("/search?q=batman");
    expect(await screen.findByRole("alert")).toHaveTextContent("Search failedFailed to fetch: boom");
  });

  it("says so when nothing matches", async () => {
    mockSearch.mockResolvedValue(ok([]));
    renderAt("/search?q=zzz");
    expect(await screen.findByText("No results for “zzz”")).toBeInTheDocument();
  });

  it("Mark wanted posts the want and the card turns Wanted; an owned reply shows In library", async () => {
    mockSearch.mockResolvedValue(ok([issue, series]));
    post.mockResolvedValueOnce({ data: { ok: true, state: "created" } }).mockResolvedValueOnce({ data: { ok: true, state: "owned" } });
    renderAt("/search?q=batman");
    const [first, second] = await cards();

    await userEvent.click(within(first).getByRole("button", { name: "Mark wanted" }));
    expect(post).toHaveBeenCalledWith("http://core/api/library/markWanted", toWant(issue));
    expect(await within(first).findByRole("button", { name: "Remove from wanted" })).toBeInTheDocument();
    expect(first.querySelector(".max-w-64 > div")).toHaveClass("bg-card-wanted");

    await userEvent.click(within(second).getByRole("button", { name: "Mark wanted" }));
    expect(await within(second).findByText("In library")).toBeInTheDocument();
    expect(second.querySelector(".max-w-64 > div")).toHaveClass("bg-card-imported");
  });

  it("Remove from wanted posts the same want to unmarkWanted and the card returns to Mark wanted", async () => {
    mockSearch.mockResolvedValue(ok([{ ...issue, wanted: true }]));
    post.mockResolvedValue({ data: { ok: true, state: "removed" } });
    renderAt("/search?q=batman");
    const hit = await card();

    await userEvent.click(within(hit).getByRole("button", { name: "Remove from wanted" }));
    expect(post).toHaveBeenCalledWith("http://core/api/library/unmarkWanted", toWant(issue));
    expect(await within(hit).findByRole("button", { name: "Mark wanted" })).toBeInTheDocument();
    expect(within(hit).queryByRole("button", { name: "Remove from wanted" })).toBeNull();
  });

  it("shows a danger Alert when removing fails and keeps the card wanted", async () => {
    mockSearch.mockResolvedValue(ok([{ ...issue, wanted: true }]));
    post.mockRejectedValue(new Error("boom"));
    renderAt("/search?q=batman");
    const hit = await card();

    await userEvent.click(within(hit).getByRole("button", { name: "Remove from wanted" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not remove from wantedboom");
    expect(within(hit).getByRole("button", { name: "Remove from wanted" })).toBeInTheDocument();
    expect(hit.querySelector(".max-w-64 > div")).toHaveClass("bg-card-wanted");
  });

  it("an owned card offers no remove action", async () => {
    mockSearch.mockResolvedValue(ok([{ ...issue, owned: true, wanted: true }]));
    renderAt("/search?q=batman");
    const hit = await card();
    expect(within(hit).getByText("In library")).toBeInTheDocument();
    expect(within(hit).queryAllByRole("button")).toHaveLength(0);
  });

  it("pages through results: Next writes page=2 to the URL and asks core for page 2", async () => {
    mockSearch.mockResolvedValue(ok(Array.from({ length: 20 }, (_, i) => ({ ...issue, ids: { comicvine: i } }))));
    renderAt("/search?q=batman");
    expect(await screen.findByText("Page 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByTestId("url")).toHaveTextContent("?q=batman&page=2");
    expect(await screen.findByText("Page 2")).toBeInTheDocument();
    expect(mockSearch).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
    expect(screen.getByRole("button", { name: "Previous page" })).toBeEnabled();
  });
});

describe("hasNextPage", () => {
  const cv = (count: number) => Array.from({ length: count }, (_, i) => ({ ...issue, ids: { comicvine: i } }));
  const metron = (count: number) => Array.from({ length: count }, (_, i) => ({ ...series, ids: { metron: i } }));
  const all = ["comicvine", "metron", "gcd"] as const;

  it.each<[string, SearchHit[], "all" | "issue" | "trade" | "series", boolean]>([
    ["all: one source has a full page", [...cv(20), ...metron(3)], "all", true],
    ["all: merged hits still count for each source", cv(20).map((h) => ({ ...h, ids: { ...h.ids, metron: 1 } })), "all", true],
    ["all: 10 + 8 + 5 hits, no source is full", [...cv(10), ...metron(8), ...metron(5)], "all", false],
    ["all: no hits", [], "all", false],
    ["series: a full page", metron(20), "series", true],
    ["series: a short page", metron(19), "series", false],
    ["trade: a short page may hide a full ComicVine page", cv(3), "trade", true],
    ["issue: one trade filtered out of a full page", cv(19), "issue", true],
  ])("%s", (_name, hits, kind, expected) =>
    expect(hasNextPage(hits, { kind, sources: [...all], limit: 20 })).toBe(expected));

  it("ignores a source that was not requested", () =>
    expect(hasNextPage(metron(20), { kind: "series", sources: ["comicvine"], limit: 20 })).toBe(false));
});

describe("toWant", () => {
  it("maps an issue hit to an issue want with its volume and the source's raw record", () => {
    expect(toWant(issue)).toEqual({
      source: "comicvine", kind: "issue", volume: { id: 42, name: "Batman" },
      issue: { id: 11, issueNumber: "12", coverDate: "2012-10-01" }, raw: { id: 11 },
    });
  });

  it("maps a trade by format, and a series to a volume want with no issue", () => {
    expect(toWant({ ...issue, format: "trade" }).kind).toBe("trade");
    expect(toWant(series)).toEqual({
      source: "metron", kind: "series", volume: { id: 5, name: "Saga", url: "https://metron/series/5", image: "s.jpg" }, raw: { id: 5 },
    });
  });
});
