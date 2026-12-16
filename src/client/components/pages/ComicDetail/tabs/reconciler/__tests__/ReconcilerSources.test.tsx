import React from "react";
import { render, screen, within } from "@testing-library/react";
import { ReconcilerBody } from "../ReconcilerBody";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { SourceMark } from "../SourceMark";
import { SOURCE_LABELS } from "../useReconciler";
import { OPTION_SELECTED, SOURCE_GLYPH, SOURCE_LOGO, SOURCE_MARK, SOURCE_ORDER, SOURCE_SHORT } from "../reconciler.utils";
import { sourceGlyph, sourceLogoSurface, sourceMark } from "../../../../../ui/foundations";

const scalar = (values: Array<[string, string]>, selectedSource: string | null = null) => ({
  kind: "scalar",
  candidates: values.map(([source, value]) => ({ source, value })),
  selectedSource,
  userValue: undefined,
});

const all = SOURCE_ORDER as any;
const PROVIDERS = ["comicvine", "metron", "gcd", "locg"] as const;
const LOCAL = ["comicInfo", "inferredMetadata"] as const;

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

const renderBody = (view: "side-by-side" | "merged") =>
  render(<ReconcilerBody state={state} view={view} activeSources={all} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />);

const header = () => (
  <ReconcilerHeader
    identity="Batman #12"
    summary={{ differ: 1, conflicts: 1, selected: 2 }}
    view="side-by-side"
    onViewChange={jest.fn()}
    onReset={jest.fn()}
    onClose={jest.fn()}
    activeSources={all}
    onSetBaseSource={jest.fn()}
  />
);

/** Every source mark on screen: a provider logo with its name as alt (or a written name), or a glyph + written name. */
const expectNamedMarks = (root: HTMLElement): number => {
  const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-source-mark]"));
  for (const m of marks) {
    const src = m.getAttribute("data-source-mark") as keyof typeof SOURCE_LABELS;
    const img = m.querySelector("img");
    if (img) {
      // the alt names the provider, unless the full name is written beside it (then the logo is decorative)
      expect(img.getAttribute("alt") === SOURCE_LABELS[src] || (img.getAttribute("alt") === "" && m.textContent === SOURCE_LABELS[src])).toBe(true);
      expect(img.parentElement!.className).toContain(sourceLogoSurface);
    } else {
      expect(m.querySelector("i")!.className).toContain(SOURCE_GLYPH[src]);
      expect(m.querySelector("i")).toHaveAttribute("aria-hidden", "true");
      expect(m.textContent === SOURCE_SHORT[src] || m.textContent === SOURCE_LABELS[src]).toBe(true);
    }
  }
  return marks.length;
};

describe("SourceMark", () => {
  it("providers render their logo (alt = provider name) on the shared logo surface; local metadata a document glyph + name", () => {
    for (const src of PROVIDERS) {
      const { container, unmount } = render(<SourceMark source={src} />);
      const img = screen.getByRole("img", { name: SOURCE_LABELS[src] });
      expect(img).toHaveAttribute("src", SOURCE_LOGO[src]);
      expect(img.className).toContain("h-4");
      expect(img.parentElement!.className).toContain(sourceLogoSurface);
      expect(container.querySelector("i")).toBeNull();
      unmount();
    }
    for (const src of LOCAL) {
      const { container, unmount } = render(<SourceMark source={src} />);
      expect(container.querySelector("img")).toBeNull();
      expect(container.querySelector("i")!.className).toContain("icon-[solar--document-text-bold-duotone]");
      expect(container).toHaveTextContent(SOURCE_SHORT[src]);
      unmount();
    }
  });

  it('name="full" writes the full name and makes the logo decorative', () => {
    const { container } = render(<SourceMark source="gcd" name="full" />);
    expect(container).toHaveTextContent("Grand Comics Database");
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });
});

describe("source tokens", () => {
  it("providers have a logo, local metadata the document glyph; every glyph is an existing Solar bold-duotone", () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const solar = require("@iconify-json/solar/icons.json").icons as Record<string, unknown>;
    for (const s of PROVIDERS) expect(SOURCE_LOGO[s]).toBeTruthy();
    for (const s of LOCAL) {
      expect(SOURCE_LOGO[s]).toBeUndefined();
      expect(SOURCE_GLYPH[s]).toBe("icon-[solar--document-text-bold-duotone]");
    }
    for (const s of SOURCE_ORDER) {
      const m = SOURCE_GLYPH[s].match(/^icon-\[solar--([a-z0-9-]+-bold-duotone)\]$/);
      expect(m).not.toBeNull();
      expect(solar[m![1]]).toBeDefined();
      expect(Object.values(sourceGlyph)).toContain(SOURCE_GLYPH[s]);
      expect(Object.values(sourceMark)).toContain(SOURCE_MARK[s]);
      expect(SOURCE_LABELS[s]).toBeTruthy();
    }
    expect(SOURCE_MARK.comicvine).toBe("bg-comicvine");
    expect(SOURCE_MARK.comicInfo).toBe(SOURCE_MARK.inferredMetadata);
  });
});

describe("no colour dots", () => {
  it.each(["side-by-side", "merged"] as const)("%s: no swatch / dot anywhere; source colour only on the selected-value accent and column underline", (view) => {
    const { container } = render(
      <>
        {header()}
        <ReconcilerBody state={state} view={view} activeSources={all} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />
      </>,
    );
    expect(container.querySelector("[data-swatch]")).toBeNull();
    const colours = Object.values(sourceMark).flatMap((m) => m.split(" ")).filter((c) => !c.startsWith("dark:"));
    const coloured = Array.from(container.querySelectorAll<HTMLElement>("[class]")).filter((el) =>
      el.className.split(/\s+/).some((c) => colours.includes(c)),
    );
    expect(coloured.length).toBeGreaterThan(0);
    for (const el of coloured) {
      expect(el).toHaveAttribute("data-accent");
      expect(el).toHaveAttribute("aria-hidden", "true");
      const owner = el.closest("button");
      // either the accent of a pressed (selected) value, or a column header underline
      if (owner) expect(owner).toHaveAttribute("aria-pressed", "true");
      else expect(el.closest('[data-testid="reconciler-source-columns"]')).not.toBeNull();
    }
    expectNamedMarks(container);
  });
});

describe("source identity in the drawer", () => {
  it("Use all from: one logo-only button per provider (accessible name 'Use all from X'), glyph + short name for local metadata", () => {
    render(header());
    const useAll = within(screen.getByRole("group", { name: "Use all values from one source" })).getAllByRole("button");
    expect(useAll.map((b) => b.getAttribute("aria-label"))).toEqual(SOURCE_ORDER.map((s) => `Use all from ${SOURCE_LABELS[s]}`));
    for (const [i, s] of SOURCE_ORDER.entries()) {
      expect(useAll[i].querySelector(`[data-source-mark="${s}"]`)).not.toBeNull();
      if (SOURCE_LOGO[s]) expect(useAll[i].textContent).toBe("");
      else expect(useAll[i]).toHaveTextContent(SOURCE_SHORT[s]);
    }
    expect(screen.queryByTestId("reconciler-source-legend")).not.toBeInTheDocument();
    expectNamedMarks(document.body);
  });

  it("side by side: each column header is the source's mark + full name over a 2px underline in its colour", () => {
    renderBody("side-by-side");
    const columns = screen.getByTestId("reconciler-source-columns");
    expect(Array.from(columns.querySelectorAll("[data-source-mark]")).map((s) => s.getAttribute("data-source-mark"))).toEqual(SOURCE_ORDER);
    expect(columns).toHaveTextContent("ComicVine");
    expect(columns).toHaveTextContent("Local File");
    const lines = Array.from(columns.querySelectorAll<HTMLElement>("[data-accent]"));
    expect(lines.map((l) => l.getAttribute("data-accent"))).toEqual(SOURCE_ORDER);
    for (const l of lines) {
      expect(l.className).toContain("h-0.5");
      expect(l.className).toContain(SOURCE_MARK[l.getAttribute("data-accent") as keyof typeof SOURCE_MARK]);
    }
  });

  it.each(["side-by-side", "merged"] as const)("%s: the selected value carries a 2px left accent in its source's colour; unselected values none", (view) => {
    renderBody(view);
    const publisher = screen.getByRole("group", { name: "Publisher" });
    const picked = within(publisher).getByRole("button", { name: /Grand Comics Database: IDW$/ });
    const accent = picked.querySelector<HTMLElement>("[data-accent]")!;
    expect(accent).toHaveAttribute("data-accent", "gcd");
    expect(accent.className).toContain("w-0.5");
    expect(accent.className).toContain("left-0");
    expect(accent.className).toContain(SOURCE_MARK.gcd);
    expect(picked.className).toContain(OPTION_SELECTED);
    const other = within(publisher).getByRole("button", { name: /Metron: IDW Publishing$/ });
    expect(other.querySelector("[data-accent]")).toBeNull();
    // an unresolved conflict has no accent anywhere
    expect(screen.getByRole("group", { name: "Issue Number" }).querySelector("[data-accent]")).toBeNull();
  });

  it("merged: the chosen value names its source with the logo; every alternate card carries its mark", () => {
    renderBody("merged");
    const publisher = screen.getByRole("group", { name: "Publisher" });
    const chosen = within(publisher).getByTestId("reconciler-chosen-source");
    expect(chosen).toHaveTextContent(/^from$/);
    expect(within(chosen).getByRole("img", { name: "Grand Comics Database" })).toBeInTheDocument();
    const cards = within(publisher).getAllByRole("button");
    expect(cards.map((c) => c.querySelector("[data-source-mark]")?.getAttribute("data-source-mark"))).toEqual(["metron", "gcd"]);
    const issue = screen.getByRole("group", { name: "Issue Number" });
    const issueMarks = within(issue).getAllByRole("button").map((c) => c.querySelector("[data-source-mark]")?.getAttribute("data-source-mark"));
    expect(issueMarks).toEqual(["comicvine", "metron", "comicInfo", "inferredMetadata"]);
    expect(within(issue).getAllByRole("button")[2]).toHaveTextContent("ComicInfo");
    expect(expectNamedMarks(document.body)).toBeGreaterThan(10);
  });

  it("mixed-source lists mark each item with its source (logo alt or glyph + name)", () => {
    renderBody("merged");
    const characters = screen.getByRole("group", { name: "Characters" });
    expect(within(characters).getByRole("checkbox", { name: /Batman.*ComicVine/ })).toBeInTheDocument();
    const creators = screen.getByRole("group", { name: "Credits" });
    expect(creators.querySelector('[data-source-mark="comicInfo"] i')!.className).toContain("document-text");
    expectNamedMarks(document.body);
  });
});
