import React from "react";
import { render, screen, within } from "@testing-library/react";
import { ReconcilerBody } from "../ReconcilerBody";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { SOURCE_LABELS } from "../useReconciler";
import { SOURCE_GLYPH, SOURCE_MARK, SOURCE_ORDER, SOURCE_SHORT } from "../reconciler.utils";
import { sourceGlyph, sourceMark } from "../../../../../ui/foundations";

const scalar = (values: Array<[string, string]>, selectedSource: string | null = null) => ({
  kind: "scalar",
  candidates: values.map(([source, value]) => ({ source, value })),
  selectedSource,
  userValue: undefined,
});

const all = SOURCE_ORDER as any;
const state: any = {
  series: scalar([["comicvine", "Batman"], ["metron", "Batman"]], "comicvine"),
  issueNumber: scalar([["comicvine", "12"], ["metron", "012"], ["comicInfo", "12"], ["inferredMetadata", "12"]]),
  publisher: scalar([["metron", "IDW Publishing"], ["gcd", "IDW"]], "gcd"),
  imprint: scalar([["locg", "Black Label"]], "locg"),
  characters: {
    kind: "array",
    items: [
      { itemKey: "bat", displayValue: "Batman", source: "comicvine", selected: true },
      { itemKey: "bane", displayValue: "Bane", source: "metron", selected: false },
    ],
  },
  creators: {
    kind: "credits",
    items: [
      { itemKey: "a", name: "Tom King", role: "Writer", source: "gcd", selected: true },
      { itemKey: "b", name: "David Finch", role: "Artist", source: "comicInfo", selected: true },
    ],
  },
};

/** Every swatch sits beside its written source name (colour is never the only carrier) and is decorative. */
const expectNamedSwatches = (root: HTMLElement): number => {
  const swatches = Array.from(root.querySelectorAll<HTMLElement>("[data-swatch]"));
  for (const sw of swatches) {
    const src = sw.getAttribute("data-swatch") as keyof typeof SOURCE_LABELS;
    expect(sw).toHaveAttribute("aria-hidden", "true");
    expect(sw.className).toContain(SOURCE_MARK[src]);
    const written = sw.parentElement!.textContent!;
    expect(written.includes(SOURCE_LABELS[src]) || written.includes(SOURCE_SHORT[src])).toBe(true);
  }
  return swatches.length;
};

const renderBody = (view: "side-by-side" | "merged") =>
  render(
    <ReconcilerBody state={state} filter="all" view={view} activeSources={all} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />,
  );

describe("source colour tokens", () => {
  it("every source has a distinct mark from foundations.sourceMark (brand colours plus neutral ComicInfo / Local)", () => {
    const marks = SOURCE_ORDER.map((s) => SOURCE_MARK[s]);
    expect(new Set(marks).size).toBe(SOURCE_ORDER.length);
    for (const m of marks) expect(Object.values(sourceMark)).toContain(m);
    expect(SOURCE_MARK.comicvine).toBe("bg-comicvine");
    expect(SOURCE_MARK.inferredMetadata).toContain("ring-");
  });
});

describe("source identity in the drawer", () => {
  it("the Use all buttons are the one source legend (swatch + name each); there is no separate legend row", () => {
    render(
      <ReconcilerHeader
        identity="Batman #12"
        summary={{ differ: 1, conflicts: 1, selected: 2 }}
        filter="all"
        onFilterChange={jest.fn()}
        view="side-by-side"
        onViewChange={jest.fn()}
        onReset={jest.fn()}
        onClose={jest.fn()}
        activeSources={all}
        onSetBaseSource={jest.fn()}
      />,
    );
    expect(screen.queryByRole("list", { name: "Sources" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("reconciler-source-legend")).not.toBeInTheDocument();
    // each source is named exactly once in the header: on its Use all button
    expect(Array.from(document.querySelectorAll("[data-swatch]")).map((s) => s.getAttribute("data-swatch"))).toEqual(SOURCE_ORDER);
    const useAll = within(screen.getByRole("group", { name: "Use all values from one source" })).getAllByRole("button");
    for (const b of useAll) expect(b.querySelector("[data-swatch]")).not.toBeNull();
    expect(useAll[0]).toHaveAccessibleName("Use all from ComicVine");
    expectNamedSwatches(document.body);
  });

  it("merged: the chosen value names its source with a swatch; every alternate card carries swatch + name", () => {
    renderBody("merged");
    const publisher = screen.getByRole("group", { name: "Publisher" });
    const chosen = within(publisher).getByTestId("reconciler-chosen-source");
    expect(chosen).toHaveTextContent("from Grand Comics Database");
    expect(chosen.querySelector("[data-swatch]")).toHaveAttribute("data-swatch", "gcd");
    const cards = within(publisher).getAllByRole("button");
    expect(cards.map((c) => c.querySelector("[data-swatch]")?.getAttribute("data-swatch"))).toEqual(["metron", "gcd"]);
    expect(cards[0]).toHaveTextContent("Metron");
    expect(cards[1]).toHaveTextContent("GCD");
    // ComicInfo and Local File alternates get their neutral marks too
    const issue = screen.getByRole("group", { name: "Issue Number" });
    const issueMarks = within(issue).getAllByRole("button").map((c) => c.querySelector("[data-swatch]")?.getAttribute("data-swatch"));
    expect(issueMarks).toEqual(["comicvine", "metron", "comicInfo", "inferredMetadata"]);
    expect(expectNamedSwatches(document.body)).toBeGreaterThan(10);
  });

  it("mixed-source lists mark each item with its source", () => {
    renderBody("merged");
    const characters = screen.getByRole("group", { name: "Characters" });
    expect(within(characters).getByRole("checkbox", { name: /Batman.*CV/ })).toBeInTheDocument();
    const creators = screen.getByRole("group", { name: "Credits" });
    expect(creators.querySelector('[data-swatch="comicInfo"]')).not.toBeNull();
    expectNamedSwatches(document.body);
  });

  it("side by side: each column header is swatch + source name", () => {
    renderBody("side-by-side");
    const header = screen.getAllByTestId("reconciler-source-columns")[0];
    expect(Array.from(header.querySelectorAll("[data-swatch]")).map((s) => s.getAttribute("data-swatch"))).toEqual(SOURCE_ORDER);
    expect(header).toHaveTextContent("ComicVine");
    expect(header).toHaveTextContent("Local File");
    expectNamedSwatches(document.body);
  });
});

describe("source glyphs", () => {
  it("every source id has a distinct Solar bold-duotone glyph that exists, plus a dot and a written name", () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const solar = require("@iconify-json/solar/icons.json").icons as Record<string, unknown>;
    const glyphs = SOURCE_ORDER.map((s) => SOURCE_GLYPH[s]);
    expect(new Set(glyphs).size).toBe(SOURCE_ORDER.length);
    for (const s of SOURCE_ORDER) {
      const m = SOURCE_GLYPH[s].match(/^icon-\[solar--([a-z0-9-]+-bold-duotone)\]$/);
      expect(m).not.toBeNull();
      expect(solar[m![1]]).toBeDefined();
      expect(Object.values(sourceGlyph)).toContain(SOURCE_GLYPH[s]);
      expect(Object.values(sourceMark)).toContain(SOURCE_MARK[s]);
      expect(SOURCE_LABELS[s]).toBeTruthy();
      expect(SOURCE_SHORT[s]).toBeTruthy();
    }
  });

  it("every named source shows dot, glyph and name together (legend buttons, column header, cards, 'from X', mixed lists)", () => {
    const { container } = render(
      <>
        <ReconcilerHeader identity="Batman #12" summary={{ differ: 1, conflicts: 0, selected: 1 }} filter="all" onFilterChange={jest.fn()} onReset={jest.fn()} onClose={jest.fn()} activeSources={all} onSetBaseSource={jest.fn()} />
        <ReconcilerBody state={state} filter="all" view="side-by-side" activeSources={all} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />
      </>,
    );
    const names = Array.from(container.querySelectorAll<HTMLElement>("[data-glyph]"));
    expect(names.length).toBeGreaterThan(0);
    for (const g of names) {
      const src = g.getAttribute("data-glyph") as keyof typeof SOURCE_LABELS;
      const row = g.parentElement!;
      expect(row.querySelector(`[data-swatch="${src}"]`)).not.toBeNull();
      expect(g.querySelector("i")!.className).toContain(SOURCE_GLYPH[src]);
      expect(g.querySelector("i")).toHaveAttribute("aria-hidden", "true");
      expect(row.textContent!.includes(SOURCE_LABELS[src]) || row.textContent!.includes(SOURCE_SHORT[src])).toBe(true);
    }
    for (const s of SOURCE_ORDER) {
      expect(screen.getByRole("button", { name: `Use all from ${SOURCE_LABELS[s]}` }).querySelector(`[data-glyph="${s}"]`)).not.toBeNull();
      expect(screen.getByTestId("reconciler-source-columns").querySelector(`[data-glyph="${s}"]`)).not.toBeNull();
    }
  });
});
