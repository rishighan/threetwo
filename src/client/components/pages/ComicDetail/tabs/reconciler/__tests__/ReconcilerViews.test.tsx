import React from "react";
import { act, render, renderHook, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReconcilerBody } from "../ReconcilerBody";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { RECONCILER_VIEW_KEY, readReconcilerView, useReconcilerView } from "../reconciler.utils";

const scalar = (values: Array<[string, string]>, selectedSource: string | null = null) => ({
  kind: "scalar",
  candidates: values.map(([source, value]) => ({ source, value })),
  selectedSource,
  userValue: undefined,
});

const state: any = {
  series: scalar([["comicvine", "Batman"], ["metron", "Batman"]], "comicvine"),
  issueNumber: scalar([["comicvine", "12"], ["metron", "012"]]),
  title: scalar([["comicvine", "I Am Bane"]], "comicvine"),
  publisher: scalar([["metron", "DC Comics"], ["gcd", "DC"]], "gcd"),
  characters: {
    kind: "array",
    items: [
      { itemKey: "bat", displayValue: "Batman", source: "comicvine", selected: true },
      { itemKey: "bane", displayValue: "Bane", source: "metron", selected: false },
    ],
  },
};
const sources = ["comicvine", "metron", "gcd"] as any;

const renderBody = (view: "side-by-side" | "merged", filter: any = "all") => {
  const onSelectScalar = jest.fn();
  const onToggleItem = jest.fn();
  const utils = render(
    <ReconcilerBody
      state={state}
      filter={filter}
      view={view}
      activeSources={sources}
      onSelectScalar={onSelectScalar}
      onToggleItem={onToggleItem}
    />,
  );
  return { ...utils, onSelectScalar, onToggleItem };
};

const fieldOrder = () => screen.getAllByRole("group").map((g) => g.getAttribute("data-field"));

describe("side-by-side view", () => {
  it("names the sources in ONE sticky header row for the whole list, in column order; no per-group header", () => {
    const { container } = renderBody("side-by-side");
    const headers = screen.getAllByTestId("reconciler-source-columns");
    expect(headers).toHaveLength(1);
    expect(within(headers[0]).getByText("ComicVine")).toBeInTheDocument();
    expect(headers[0].textContent).toMatch(/ComicVine.*Metron.*Grand Comics Database/);
    // sticky at the top of the scrolling body, above (and outside) every group section
    const bar = headers[0].closest(".sticky")!;
    expect(bar.className).toContain("top-0");
    expect(bar.closest("section")).toBeNull();
    expect(bar.compareDocumentPosition(container.querySelector("section")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const section of Array.from(container.querySelectorAll("section"))) {
      expect(within(section as HTMLElement).queryByTestId("reconciler-source-columns")).not.toBeInTheDocument();
      // group headings do not stick in this view (they would cover the column header)
      expect(section.querySelector(".sticky")).toBeNull();
    }
  });

  it("a group where every field agrees is one quiet line: heading, count and the disclosure on the heading line", async () => {
    const agreeing: any = {
      ...state,
      creators: { kind: "credits", items: [{ itemKey: "w", name: "Tom King", role: "Writer", source: "comicvine", selected: true }] },
    };
    render(
      <ReconcilerBody state={agreeing} filter="all" view="side-by-side" activeSources={sources} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />,
    );
    const credits = screen.getByRole("region", { name: /^Credits/ });
    expect(credits).toHaveAttribute("data-collapsed-group", "true");
    expect(within(credits).getByRole("heading", { level: 3 })).toHaveTextContent("Credits 0 of 1 differ");
    const toggle = within(credits).getByRole("button", { name: "Show 1 matching field" });
    // the disclosure sits on the heading's own line (SectionHeading actions), no header bar, no rule, no rows
    expect(toggle.closest("div")!.parentElement).toBe(within(credits).getByRole("heading", { level: 3 }).parentElement);
    expect(credits.querySelector(".border-b")).toBeNull();
    expect(within(credits).queryAllByRole("group")).toHaveLength(0);
    await userEvent.click(toggle);
    expect(within(credits).getByRole("group", { name: "Credits" })).toBeInTheDocument();
    // groups with differences are not collapsed
    expect(screen.getByRole("region", { name: /^Identity/ })).not.toHaveAttribute("data-collapsed-group");
  });

  it("puts one cell per source in source order, an empty cell where a source has no value", async () => {
    const { onSelectScalar } = renderBody("side-by-side");
    const row = screen.getByRole("group", { name: "Issue Number" });
    const cells = Array.from(row.querySelectorAll("[data-source]")).map((c) => c.getAttribute("data-source"));
    expect(cells).toEqual(["comicvine", "metron", "gcd"]);
    expect(within(row).getByText("No value from Grand Comics Database")).toBeInTheDocument();
    const metron = within(row).getByRole("button", { name: "Metron: 012" });
    expect(metron).toHaveAttribute("aria-pressed", "false");
    metron.focus();
    await userEvent.keyboard("{Enter}");
    expect(onSelectScalar).toHaveBeenCalledWith("issueNumber", "metron");
    // no "chosen value" line in this view: the pressed cell is the choice
    expect(within(screen.getByRole("group", { name: "Publisher" })).getByRole("button", { name: "Grand Comics Database: DC" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(screen.getByRole("group", { name: "Publisher" })).queryByText(/^from /)).not.toBeInTheDocument();
  });

  it("a single-source field is still a selectable cell in its column", async () => {
    renderBody("side-by-side");
    await userEvent.click(screen.getByRole("button", { name: "Show 2 matching fields" }));
    expect(screen.getByRole("group", { name: "Title" }).querySelectorAll("button")).toHaveLength(1);
  });

  it("shares groups, ordering, conflict badges, filters and the matching-fields collapse with the merged view", async () => {
    renderBody("side-by-side");
    expect(fieldOrder()).toEqual(["issueNumber", "publisher", "characters"]);
    expect(screen.getAllByText("Conflict")).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Show 2 matching fields" }));
    expect(fieldOrder()).toEqual(["issueNumber", "series", "title", "publisher", "characters"]);
  });

  it("filters the same way", () => {
    renderBody("side-by-side", "conflicts");
    expect(fieldOrder()).toEqual(["issueNumber"]);
  });

  it("list rows keep their checkboxes", async () => {
    const { onToggleItem } = renderBody("side-by-side");
    await userEvent.click(screen.getByRole("checkbox", { name: /Bane/ }));
    expect(onToggleItem).toHaveBeenCalledWith("characters", "bane", true);
  });
});

describe("merged view", () => {
  it("has no source column headers and states the chosen value before the alternates", () => {
    renderBody("merged");
    expect(screen.queryByTestId("reconciler-source-columns")).not.toBeInTheDocument();
    const publisher = screen.getByRole("group", { name: "Publisher" });
    // first "DC" in the row is the chosen value, ahead of the alternate cards
    const firstDc = within(publisher).getAllByText("DC")[0];
    expect(firstDc.closest("button")).toBeNull();
    const marker = within(publisher).getByTestId("reconciler-chosen-source");
    expect(marker).toHaveTextContent("from Grand Comics Database");
    expect(marker.querySelector('[data-swatch="gcd"]')).toHaveClass("bg-gcd");
    expect(within(publisher).getByRole("button", { name: "Grand Comics Database: DC" })).toHaveAttribute("aria-pressed", "true");
    expect(fieldOrder()).toEqual(["issueNumber", "publisher", "characters"]);
    expect(screen.getAllByText("Conflict")).toHaveLength(1);
  });
});

describe("view control", () => {
  const setup = (view: any, onViewChange = jest.fn()) => {
    render(
      <ReconcilerHeader
        identity="Batman #12"
        summary={{ differ: 1, conflicts: 1, selected: 2 }}
        filter="all"
        onFilterChange={jest.fn()}
        view={view}
        onViewChange={onViewChange}
        onReset={jest.fn()}
        onClose={jest.fn()}
        activeSources={sources}
        onSetBaseSource={jest.fn()}
      />,
    );
    return onViewChange;
  };

  it("is a labelled radio group: Side by side | Merged, before the filter", async () => {
    const onViewChange = setup("side-by-side");
    const group = screen.getByRole("group", { name: "View" });
    expect(within(group).getAllByRole("radio").map((r) => (r as HTMLInputElement).value)).toEqual(["side-by-side", "merged"]);
    expect(within(group).getByRole("radio", { name: "Side by side" })).toBeChecked();
    expect(group.compareDocumentPosition(screen.getByRole("group", { name: "Show fields" })) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await userEvent.click(within(group).getByRole("radio", { name: "Merged" }));
    expect(onViewChange).toHaveBeenCalledWith("merged");
  });

  it("keyboard: arrow keys switch views", async () => {
    const onViewChange = setup("merged");
    screen.getByRole("radio", { name: "Merged" }).focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(onViewChange).toHaveBeenCalledWith("side-by-side");
  });
});

describe("persisted view preference", () => {
  beforeEach(() => window.localStorage.clear());

  it("defaults to side-by-side and ignores unknown stored values", () => {
    expect(readReconcilerView()).toBe("side-by-side");
    window.localStorage.setItem(RECONCILER_VIEW_KEY, "grid");
    expect(readReconcilerView()).toBe("side-by-side");
  });

  it("stores the choice under reconciler.view and restores it on the next mount", () => {
    const first = renderHook(() => useReconcilerView());
    expect(first.result.current[0]).toBe("side-by-side");
    act(() => first.result.current[1]("merged"));
    expect(first.result.current[0]).toBe("merged");
    expect(window.localStorage.getItem("reconciler.view")).toBe("merged");
    first.unmount();
    const second = renderHook(() => useReconcilerView());
    expect(second.result.current[0]).toBe("merged");
  });

  it("still switches when storage throws", () => {
    const spy = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    const { result } = renderHook(() => useReconcilerView());
    act(() => result.current[1]("merged"));
    expect(result.current[0]).toBe("merged");
    spy.mockRestore();
  });
});
