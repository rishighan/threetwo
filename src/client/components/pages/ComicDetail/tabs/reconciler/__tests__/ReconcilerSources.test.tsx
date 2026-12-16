import React from "react";
import { render, screen, within } from "@testing-library/react";
import { ReconcilerBody } from "../ReconcilerBody";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { SourceChip } from "../SourceChip";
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
    summary={{ differ: 1, conflicts: 1 }}
    view="side-by-side"
    onViewChange={jest.fn()}
    onClose={jest.fn()}
    activeSources={all}
    onSetBaseSource={jest.fn()}
  />
);

/** The chip's written name: short in sm chips, the full label in md chips. */
const chipName = (src: keyof typeof SOURCE_LABELS, size: string | null) => (size === "md" ? SOURCE_LABELS[src] : SOURCE_SHORT[src]);

/** Every source chip on screen: logo (decorative, name written) on the logo surface, or document glyph; always the name; Badge shape. */
const expectNamedMarks = (root: HTMLElement): number => {
  const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-source-mark]"));
  for (const m of marks) {
    const src = m.getAttribute("data-source-mark") as keyof typeof SOURCE_LABELS;
    expect(m.textContent).toBe(chipName(src, m.getAttribute("data-chip-size")));
    const badge = m.firstElementChild as HTMLElement;
    expect(badge.className).toContain("rounded-md");
    expect(badge.className).toContain("text-xs");
    const img = m.querySelector("img");
    if (img) {
      expect(SOURCE_LOGO[src]).toBeTruthy();
      expect(img).toHaveAttribute("alt", "");
      expect(img.parentElement!.className).toContain(sourceLogoSurface);
      expect(m.querySelector("i")).toBeNull();
    } else {
      expect(m.querySelector("i")!.className).toContain(SOURCE_GLYPH[src]);
      expect(m.querySelector("i")).toHaveAttribute("aria-hidden", "true");
    }
  }
  return marks.length;
};

describe("SourceChip", () => {
  it("providers: logo on the shared logo surface + the written name, in the Badge shape", () => {
    for (const src of PROVIDERS) {
      const { container, unmount } = render(<SourceChip source={src} />);
      const img = container.querySelector("img")!;
      expect(img).toHaveAttribute("src", SOURCE_LOGO[src]);
      expect(img.parentElement!.className).toContain(sourceLogoSurface);
      expect(container.querySelector("i")).toBeNull();
      expect(container).toHaveTextContent(SOURCE_SHORT[src]);
      expect((container.querySelector("[data-source-mark]")!.firstElementChild as HTMLElement).className).toContain("rounded-md");
      unmount();
    }
  });

  it("local metadata: document glyph + name in the same chip shape", () => {
    for (const src of LOCAL) {
      const { container, unmount } = render(<SourceChip source={src} />);
      expect(container.querySelector("img")).toBeNull();
      expect(container.querySelector("i")!.className).toContain("icon-[solar--document-text-bold-duotone]");
      expect(container).toHaveTextContent(SOURCE_SHORT[src]);
      unmount();
    }
  });

  it("md writes the full name and uses the roomier Badge padding; sm the short name", () => {
    const md = render(<SourceChip source="gcd" size="md" />);
    expect(md.container).toHaveTextContent("Grand Comics Database");
    expect((md.container.firstElementChild!.firstElementChild as HTMLElement).className).toContain("py-1");
    md.unmount();
    const sm = render(<SourceChip source="gcd" size="sm" />);
    expect(sm.container).toHaveTextContent(/^GCD$/);
    expect((sm.container.firstElementChild!.firstElementChild as HTMLElement).className).toContain("py-0.5");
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
  it("Use all from: one real <button> per source with a md chip (logo or glyph + full name), focus ring, accessible name 'Use all from X'", () => {
    render(header());
    const useAll = within(screen.getByRole("group", { name: "Use all values from one source" })).getAllByRole("button");
    expect(useAll.map((b) => b.getAttribute("aria-label"))).toEqual(SOURCE_ORDER.map((s) => `Use all from ${SOURCE_LABELS[s]}`));
    for (const [i, s] of SOURCE_ORDER.entries()) {
      expect(useAll[i].querySelector(`[data-source-mark="${s}"]`)).not.toBeNull();
      expect(useAll[i].tagName).toBe("BUTTON");
      expect(useAll[i].className).toContain("focus-visible:ring-2");
      expect(useAll[i]).toHaveTextContent(SOURCE_LABELS[s]);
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

  it("merged: the chosen value names its source with a chip (logo + name); every alternate card carries its mark", () => {
    renderBody("merged");
    const publisher = screen.getByRole("group", { name: "Publisher" });
    const chosen = within(publisher).getByTestId("reconciler-chosen-source");
    expect(chosen).toHaveTextContent(/^from GCD$/);
    expect(chosen.querySelector("img")).not.toBeNull();
    const cards = within(publisher).getAllByRole("button");
    expect(cards.map((c) => c.querySelector("[data-source-mark]")?.getAttribute("data-source-mark"))).toEqual(["metron", "gcd"]);
    const issue = screen.getByRole("group", { name: "Issue Number" });
    const issueMarks = within(issue).getAllByRole("button").map((c) => c.querySelector("[data-source-mark]")?.getAttribute("data-source-mark"));
    expect(issueMarks).toEqual(["comicvine", "metron", "comicInfo", "inferredMetadata"]);
    expect(within(issue).getAllByRole("button")[2]).toHaveTextContent("ComicInfo");
    expect(expectNamedMarks(document.body)).toBeGreaterThan(10);
  });

  it("mixed-source lists mark each item with its source (chip: logo or glyph + name)", () => {
    renderBody("merged");
    const characters = screen.getByRole("group", { name: "Characters" });
    expect(within(characters).getByRole("checkbox", { name: /Batman.*ComicVine/ })).toBeInTheDocument();
    const creators = screen.getByRole("group", { name: "Credits" });
    expect(creators.querySelector('[data-source-mark="comicInfo"] i')!.className).toContain("document-text");
    expectNamedMarks(document.body);
  });
});

describe("publisher values are plain text", () => {
  it.each(["side-by-side", "merged"] as const)("%s: publisher and imprint show their text, no publisher logo", (view) => {
    const { container } = renderBody(view);
    const publisher = screen.getByRole("group", { name: "Publisher" });
    expect(within(publisher).getAllByText("IDW Publishing").length).toBeGreaterThan(0);
    expect(within(publisher).getAllByText("IDW").length).toBeGreaterThan(0);
    expect(container.querySelector("[data-publisher], [data-publisher-value]")).toBeNull();
    expect(within(screen.getByRole("group", { name: "Imprint" })).getAllByText("Black Label").length).toBeGreaterThan(0);
  });

  it("no reconciler source file uses PublisherLogo or the publisher map", () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const fs = require("fs"), path = require("path");
    const dir = path.join(__dirname, "..");
    for (const f of fs.readdirSync(dir).filter((n: string) => /\.tsx?$/.test(n))) {
      expect(fs.readFileSync(path.join(dir, f), "utf8")).not.toMatch(/PublisherLogo|resolvePublisher|PublisherValue/);
    }
  });
});
