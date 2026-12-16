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

import { CVMatchesPanel, EditMetadataPanelWrapper, GCDMatchesPanel, MetronMatchesPanel } from "../components/SlidingPanelContent";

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
  it.each(panels)("%s: eyebrow 'Match metadata on [logo]', title = the issue, Close at the right; the pane is named by the title", (name, source, make) => {
    const onClose = jest.fn();
    inPane(make(onClose));
    const dialog = screen.getByRole("dialog", { name: "Batman #12" });
    const h2 = within(dialog).getByRole("heading", { level: 2, name: "Batman #12" });
    expect(dialog.getAttribute("aria-labelledby")).toBe(h2.id);
    // the eyebrow describes the dialog; the logo's aria-label makes the source part of the readable text
    // (jsdom's description computation drops the logo's aria-label; browsers read "Match metadata on ComicVine": the logo is a named img inside the eyebrow)
    expect(dialog).toHaveAccessibleDescription(/^Match metadata on/);
    expect(h2.className).toContain("text-xl");
    expect(h2.className).toContain("font-semibold");
    expect(h2.className).not.toMatch(/uppercase/);
    expect(h2).toHaveTextContent(/^Batman #12$/);
    const eyebrow = document.getElementById(dialog.getAttribute("aria-describedby")!)!;
    expect(eyebrow.tagName).toBe("P");
    expect(eyebrow.className).toContain("text-xs");
    expect(eyebrow.className).toContain("uppercase");
    expect(eyebrow.className).toContain("tracking-wide");
    expect(eyebrow).toHaveTextContent(/^Match metadata on$/);
    // the logo (SourceMark xs, 16px) follows the sentence inline, centred on the line, and names the source
    const mark = eyebrow.querySelector<HTMLElement>(`[data-source-mark="${source}"]`)!;
    expect(mark).not.toBeNull();
    expect(mark).toHaveAttribute("role", "img");
    expect(mark).toHaveAttribute("aria-label", name);
    expect(within(eyebrow).getByRole("img", { name })).toBe(mark);
    expect(mark.closest('[aria-hidden="true"]')).toBeNull();
    expect(mark.getAttribute("data-mark-size")).toBe("xs");
    expect(mark.style.height).toBe("16px");
    expect(mark.parentElement!.className).toContain("items-center");
    // Close is a named IconButton at the far right of the title row
    const close = within(dialog).getByRole("button", { name: "Close" });
    expect(h2.parentElement!.lastElementChild!.contains(close)).toBe(true);
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Searching for:")).toBeNull();
  });

  it("a long issue title wraps in normal case", () => {
    const long = "Teenage Mutant Ninja Turtles New Animated Adventures Free Comic Book Day #2013";
    inPane(<CVMatchesPanel {...common} inferredMetadata={{ issue: { name: "Teenage Mutant Ninja Turtles New Animated Adventures Free Comic Book Day", number: 2013 } } as any} comicVineMatches={[]} onClose={jest.fn()} />);
    const h2 = screen.getByRole("heading", { level: 2, name: long });
    expect(h2.className).not.toMatch(/truncate|whitespace-nowrap|uppercase/);
  });

  it("the search form is pinned at the top of the scrolling body", () => {
    inPane(panels[0][2](jest.fn()));
    const toggle = screen.getByRole("button", { name: /Manual Search/ });
    const sticky = toggle.closest(".sticky")!;
    expect(sticky.className).toContain("top-0");
    expect(sticky.parentElement!.className).toContain("overflow-y-auto");
  });

  it("with no inferred issue title the title is the file name, then 'Untitled issue'; the eyebrow stays", () => {
    const { unmount } = render(
      <div role="dialog" aria-label='Modal "x"'>
        <CVMatchesPanel {...common} inferredMetadata={{} as any} rawFileDetails={{ name: "Batman 012 (2012)" } as any} comicVineMatches={[]} onClose={jest.fn()} />
      </div>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Batman 012 (2012)" })).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription(/^Match metadata on/);
    unmount();
    inPane(<CVMatchesPanel {...common} inferredMetadata={{} as any} comicVineMatches={[]} onClose={jest.fn()} />);
    expect(screen.getByRole("dialog", { name: "Untitled issue" })).toHaveAccessibleDescription(/^Match metadata on/);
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
    expect(screen.getByRole("dialog")).not.toHaveAttribute("aria-describedby");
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

describe("EditMetadataPanelWrapper", () => {
  it("draws the OverlayHeader (eyebrow = the comic, title = Edit Metadata), Close calls onClose, no footer actions", () => {
    const onClose = jest.fn();
    render(<EditMetadataPanelWrapper rawFileDetails={{ name: "Batman 012.cbz" }} inferredMetadata={{ issue: { name: "Batman", number: "12" } }} onClose={onClose} />);
    expect(screen.getByRole("heading", { name: "Edit Metadata" })).toBeInTheDocument();
    expect(screen.getByText("Batman #12")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });
});
