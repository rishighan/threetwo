import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";

const storeState = {
  comicvine: { scrapingStatus: "" },
  metron: { scrapingStatus: "" },
  gcd: { scrapingStatus: "" },
  getSocket: jest.fn(),
};
jest.mock("../../../../store", () => ({
  useStore: (sel: (s: typeof storeState) => unknown) => sel(storeState),
}));
jest.mock("../MatchPanel/MatchResultCard", () => ({
  MatchResultCard: ({ match, isBestMatch }: { match: { id: string; series: { name: string } }; isBestMatch: boolean }) => (
    <div data-testid="match-card" data-best={isBestMatch || undefined}>
      {match.series.name}
    </div>
  ),
}));

import { CVMatchesPanel, GCDMatchesPanel, MetronMatchesPanel } from "../components/SlidingPanelContent";

const common = {
  inferredMetadata: { issue: { name: "Batman", number: 12 } } as any,
  comicObjectId: "c1",
  queryClient: {} as any,
  onMatchApplied: jest.fn(),
  onManualSearch: jest.fn(),
};

/** The react-modal content react-sliding-pane renders: a dialog with the library's generic aria-label. */
const inPane = (ui: React.ReactElement) => render(<div role="dialog" aria-label='Modal "x"'>{ui}</div>);

const panels = [
  ["ComicVine", "comicvine", (onClose: () => void) => <CVMatchesPanel {...common} comicVineMatches={[]} onClose={onClose} />],
  ["Metron", "metron", (onClose: () => void) => <MetronMatchesPanel {...common} metronMatches={[]} onClose={onClose} />],
  ["Grand Comics Database", "gcd", (onClose: () => void) => <GCDMatchesPanel {...common} gcdMatches={[]} onClose={onClose} />],
] as const;

describe("match drawer header (OverlayHeader)", () => {
  it.each(panels)("%s: eyebrow is the comic, title 'Match metadata on [logo]', Close at the right; the pane is named by the title", (name, source, make) => {
    const onClose = jest.fn();
    inPane(make(onClose));
    const dialog = screen.getByRole("dialog", { name: `Match metadata on ${name}` });
    const h2 = within(dialog).getByRole("heading", { level: 2, name: `Match metadata on ${name}` });
    expect(dialog.getAttribute("aria-labelledby")).toBe(h2.id);
    expect(dialog).toHaveAccessibleDescription("Batman #12");
    expect(h2.className).toContain("text-xl");
    expect(h2).toHaveTextContent(/^Match metadata on$/);
    expect(h2).not.toHaveTextContent("Batman");
    // the comic is the eyebrow, not repeated in the title
    expect(within(dialog).getByText("Batman #12").tagName).toBe("P");
    // the logo (SourceMark sm, 20px) follows the sentence inline and names the source
    const mark = h2.querySelector<HTMLElement>(`[data-source-mark="${source}"]`)!;
    expect(mark).not.toBeNull();
    expect(mark).toHaveAttribute("role", "img");
    expect(mark).toHaveAttribute("aria-label", name);
    expect(mark.closest('[aria-hidden="true"]')).toBeNull();
    expect(mark.getAttribute("data-mark-size")).toBe("sm");
    expect(mark.style.height).toBe("20px");
    expect(mark.parentElement!.className).toContain("items-center");
    // Close is a named IconButton at the far right of the title row
    const close = within(dialog).getByRole("button", { name: "Close" });
    expect(h2.parentElement!.lastElementChild!.contains(close)).toBe(true);
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
    // the old "Searching for:" box is gone (the title carries the comic)
    expect(screen.queryByText("Searching for:")).toBeNull();
  });

  it("the search form is pinned at the top of the scrolling body", () => {
    inPane(panels[0][2](jest.fn()));
    const toggle = screen.getByRole("button", { name: /Manual Search/ });
    const sticky = toggle.closest(".sticky")!;
    expect(sticky.className).toContain("top-0");
    expect(sticky.parentElement!.className).toContain("overflow-y-auto");
  });

  it("with no inferred comic name there is no eyebrow and the title is unchanged", () => {
    inPane(<CVMatchesPanel {...common} inferredMetadata={{} as any} comicVineMatches={[]} onClose={jest.fn()} />);
    expect(screen.getByRole("heading", { level: 2, name: "Match metadata on ComicVine" })).toBeInTheDocument();
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
  });

  it("removes its aria-labelledby from the pane on unmount (the Edit Metadata panel shares the pane)", () => {
    const { rerender } = render(
      <div role="dialog" aria-label='Modal "x"'>
        {panels[0][2](jest.fn())}
      </div>,
    );
    act(() => {
      rerender(<div role="dialog" aria-label='Modal "x"' />);
    });
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-labelledby");
  });
});

describe("match drawer states: the same wording and components for every source", () => {
  afterEach(() => {
    storeState.comicvine.scrapingStatus = "";
  });

  const make = {
    comicvine: (p: object) => <CVMatchesPanel {...common} comicVineMatches={[]} onClose={jest.fn()} {...p} />,
    metron: (p: object) => <MetronMatchesPanel {...common} metronMatches={[]} onClose={jest.fn()} {...p} />,
    gcd: (p: object) => <GCDMatchesPanel {...common} gcdMatches={[]} onClose={jest.fn()} {...p} />,
  };
  const names = { comicvine: "ComicVine", metron: "Metron", gcd: "Grand Comics Database" } as const;
  const sources = ["comicvine", "metron", "gcd"] as const;

  it.each(sources)("%s loading: the approved Spinner (status) and 'Searching {source}…'", (source) => {
    inPane(make[source]({ isLoading: true }));
    expect(screen.getByRole("status")).toHaveTextContent(`Searching ${names[source]}…`);
    expect(screen.queryByText(/No matches found/)).toBeNull();
  });

  it("a live scraping status shows as the loading line while results are not in", () => {
    storeState.comicvine.scrapingStatus = "Scoring 12 volumes";
    inPane(make.comicvine({}));
    expect(screen.getByRole("status")).toHaveTextContent("Scoring 12 volumes");
  });

  it.each(sources)("%s error: the approved danger Alert titled 'Couldn't search {source}', the message as its body", (source) => {
    inPane(make[source]({ error: "Request failed with status code 502" }));
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-testid", "match-error");
    expect(alert).toHaveTextContent(`Couldn't search ${names[source]}`);
    expect(alert).toHaveTextContent("Request failed with status code 502");
    expect(alert.className).toContain("bg-red-100"); // foundations.status.danger
  });

  it.each(sources)("%s empty: quiet text with a hint, not an alert", (source) => {
    inPane(make[source]({}));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText(`No matches found on ${names[source]}.`)).toBeInTheDocument();
    expect(screen.getByText("Try the manual search above with a different name, issue number or year.")).toBeInTheDocument();
  });

  it("results: an 'N matches' h3 then one MatchResultCard per match, best first", () => {
    const raw = [
      { id: 1, score: 90, name: "Batman", start_year: "2011", count_of_issues: 52, publisher: { name: "DC" }, image: {} },
      { id: 2, score: 70, name: "Batman Inc", start_year: "2012", count_of_issues: 13, publisher: { name: "DC" }, image: {} },
    ];
    inPane(make.comicvine({ comicVineMatches: raw }));
    expect(screen.getByRole("heading", { level: 3, name: "2 matches" })).toBeInTheDocument();
    const cards = screen.getAllByTestId("match-card");
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveAttribute("data-best");
  });
});
