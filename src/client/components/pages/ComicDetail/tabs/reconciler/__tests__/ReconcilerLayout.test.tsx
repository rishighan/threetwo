import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReconcilerBody } from "../ReconcilerBody";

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

const renderBody = () => {
  const onSelectScalar = jest.fn();
  const onToggleItem = jest.fn();
  const utils = render(
    <ReconcilerBody
      state={state}
      activeSources={sources}
      onSelectScalar={onSelectScalar}
      onToggleItem={onToggleItem}
    />,
  );
  return { ...utils, onSelectScalar, onToggleItem };
};

const fieldOrder = () => screen.getAllByRole("group").map((g) => g.getAttribute("data-field"));

describe("reconciler layout", () => {
  it("names the sources in ONE sticky header row for the whole list, in column order; no per-group header", () => {
    const { container } = renderBody();
    const headers = screen.getAllByTestId("reconciler-source-columns");
    expect(headers).toHaveLength(1);
    expect(within(headers[0]).getByRole("img", { name: "ComicVine" })).toBeInTheDocument();
    expect(within(headers[0]).getAllByRole("img").map((i) => i.getAttribute("aria-label"))).toEqual(["ComicVine", "Metron", "Grand Comics Database"]);
    // sticky at the top of the scrolling body, above (and outside) every group section
    const bar = headers[0].closest(".sticky")!;
    expect(bar.className).toContain("top-0");
    expect(bar.closest("section")).toBeNull();
    expect(bar.compareDocumentPosition(container.querySelector("section")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const section of Array.from(container.querySelectorAll("section"))) {
      expect(within(section as HTMLElement).queryByTestId("reconciler-source-columns")).not.toBeInTheDocument();
      // group headings do not stick (they would cover the column header)
      expect(section.querySelector(".sticky")).toBeNull();
    }
  });

  it("a group where every field agrees is still fully shown: heading and its rows, no disclosure", () => {
    const agreeing: any = {
      ...state,
      creators: { kind: "credits", items: [{ itemKey: "w", name: "Tom King", role: "Writer", source: "comicvine", selected: true }] },
    };
    render(
      <ReconcilerBody state={agreeing} activeSources={sources} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />,
    );
    const credits = screen.getByRole("region", { name: /^Credits/ });
    expect(credits).not.toHaveAttribute("data-collapsed-group");
    expect(within(credits).getByRole("heading", { level: 3 })).toHaveTextContent(/^Credits$/);
    expect(within(credits).queryByRole("button", { name: /matching field/ })).not.toBeInTheDocument();
    const row = within(credits).getByRole("group", { name: "Credits" });
    expect(row).toHaveAttribute("data-matching", "true");
    expect(within(row).getByRole("checkbox")).toBeChecked();
  });

  it("puts one cell per source in source order, an empty cell where a source has no value", async () => {
    const { onSelectScalar } = renderBody();
    const row = screen.getByRole("group", { name: "Issue Number" });
    const cells = Array.from(row.querySelectorAll("[data-source]")).map((c) => c.getAttribute("data-source"));
    expect(cells).toEqual(["comicvine", "metron", "gcd"]);
    expect(within(row).getByText("No value from Grand Comics Database")).toBeInTheDocument();
    const metron = within(row).getByRole("button", { name: "Metron: 012" });
    expect(metron).toHaveAttribute("aria-pressed", "false");
    metron.focus();
    await userEvent.keyboard("{Enter}");
    expect(onSelectScalar).toHaveBeenCalledWith("issueNumber", "metron");
    // no "chosen value" line: the pressed cell is the choice
    expect(within(screen.getByRole("group", { name: "Publisher" })).getByRole("button", { name: "Grand Comics Database: DC" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(screen.getByRole("group", { name: "Publisher" })).queryByText(/^from /)).not.toBeInTheDocument();
  });

  it("a single-source field is still a selectable cell in its column", async () => {
    renderBody();
    expect(screen.getByRole("group", { name: "Title" }).querySelectorAll("button")).toHaveLength(1);
  });

  it("groups, orders and badges conflicts; every field is shown", () => {
    renderBody();
    expect(screen.getAllByText("Conflict")).toHaveLength(1);
    expect(fieldOrder()).toEqual(["issueNumber", "series", "title", "publisher", "characters"]);
  });

  it("has no filter and nothing collapsible: every field of every group is listed", () => {
    renderBody();
    expect(fieldOrder()).toEqual(["issueNumber", "series", "title", "publisher", "characters"]);
    expect(document.querySelector("[aria-expanded]")).toBeNull();
    expect(document.querySelector("details, summary, [data-collapsed-group]")).toBeNull();
  });

  it("list rows keep their checkboxes", async () => {
    const { onToggleItem } = renderBody();
    await userEvent.click(screen.getByRole("checkbox", { name: /Bane/ }));
    expect(onToggleItem).toHaveBeenCalledWith("characters", "bane", true);
  });

  describe("value width by source count", () => {
    const one: any = {
      volume: scalar([["local", "2012"]], "local"),
      title: scalar([["local", "Teenage Mutant Ninja Turtles"]], "local"),
      description: scalar([["local", "A long summary"]], "local"),
      characters: { kind: "array", items: [{ itemKey: "a", displayValue: "A", source: "local", selected: true }] },
    };
    const renderWith = (st: any, srcs: any) =>
      render(<ReconcilerBody state={st} activeSources={srcs} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />);
    const cell = (c: HTMLElement, field: string) => c.querySelector(`[data-field="${field}"] [data-source]`) as HTMLElement;
    const template = (el: Element) => (el as HTMLElement).style.gridTemplateColumns;

    it("one source: bounded value cells, short numbers narrower, header and rows use a bounded column", () => {
      const { container } = renderWith(one, ["local"]);
      expect(cell(container, "title").className).toContain("max-w-md");
      expect(cell(container, "volume").className).toContain("max-w-48");
      expect(template(screen.getByTestId("reconciler-source-columns"))).toBe("14rem minmax(0, 28rem)");
      expect(template(container.querySelector('[data-field="title"]')!)).toBe("14rem minmax(0, 28rem)");
      // long text and list rows get the wider (max-w-2xl) column
      expect(template(container.querySelector('[data-field="description"]')!)).toBe("14rem minmax(0, 42rem)");
      expect(template(container.querySelector('[data-field="characters"]')!)).toBe("14rem minmax(0, 42rem)");
    });

    it("two sources: equal columns, no max-w on cells", () => {
      const two = { title: scalar([["local", "A"], ["comicvine", "B"]], "local") } as any;
      const { container } = renderWith(two, ["local", "comicvine"]);
      expect(cell(container, "title").className).not.toContain("max-w");
      expect(template(screen.getByTestId("reconciler-source-columns"))).toBe("14rem repeat(2, minmax(0, 1fr))");
      expect(template(container.querySelector('[data-field="title"]')!)).toBe("14rem repeat(2, minmax(0, 1fr))");
    });
  });
});
