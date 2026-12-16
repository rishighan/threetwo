import React from "react";
import fs from "fs";
import path from "path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReconcilerBody } from "../ReconcilerBody";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { SourceMark } from "../SourceMark";
import { SOURCE_LABELS } from "../useReconciler";
import { OPTION_SELECTED, SOURCE_GLYPH, SOURCE_LOGO, SOURCE_LOGO_ASPECT, SOURCE_MARK, SOURCE_ORDER, SOURCE_WORD } from "../reconciler.utils";
import { sourceGlyph, sourceMark } from "../../../../../ui/foundations";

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

const renderBody = () =>
  render(<ReconcilerBody state={state} activeSources={all} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />);

const header = () => (
  <ReconcilerHeader
    identity="Batman #12"
    summary={{ differ: 1, conflicts: 1 }}
    onClose={jest.fn()}
  />
);

/** Every source mark on screen: provider = logo alone (role=img named by the source, tooltip, no visible name) on the logo surface; local = glyph + short word. */
const expectMarks = (root: HTMLElement): number => {
  const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-source-mark]"));
  for (const m of marks) {
    const src = m.getAttribute("data-source-mark") as keyof typeof SOURCE_LABELS;
    const size = m.getAttribute("data-mark-size") as "sm" | "md";
    expect(m).toHaveAttribute("title", SOURCE_LABELS[src]);
    expect(m.className).not.toContain("rounded-md");
    if (SOURCE_LOGO[src]) {
      expect(m).toHaveAttribute("role", "img");
      expect(m).toHaveAttribute("aria-label", SOURCE_LABELS[src]);
      // A transparent single-colour mark: a CSS mask over `bg-current`, no tile, padding, border or other background.
      expect(m.className).toContain("bg-current");
      expect(m.className).toContain("max-w-28");
      expect(m.className).toContain("text-slate-900");
      expect(m.className).toContain("dark:text-slate-100");
      expect(m.className).not.toMatch(/(^|\s)(bg-(?!current)|rounded|p[xy]?-|border|ring)/);
      expect(m.style.height).toBe(size === "md" ? "24px" : "20px");
      expect(parseInt(m.style.width, 10)).toBeGreaterThan(0);
      expect(m.getAttribute("style")).toContain(SOURCE_LOGO[src]);
      expect(m.textContent).toBe("");
      expect(m.querySelector("img")).toBeNull();
      expect(m.querySelector("i")).toBeNull();
    } else {
      expect(m.querySelector("img")).toBeNull();
      expect(m.className).toContain("text-xs");
      expect(m.textContent).toBe(SOURCE_WORD[src]![size]);
      expect(m.querySelector("i")!.className).toContain(SOURCE_GLYPH[src]);
      expect(m.querySelector("i")!.className).toContain("h-5 w-5");
      expect(m.querySelector("i")).toHaveAttribute("aria-hidden", "true");
    }
  }
  return marks.length;
};

describe("SourceMark", () => {
  it("providers: a transparent mask logo alone (no tile), named by role=img + aria-label + title, no visible name", () => {
    for (const src of PROVIDERS) {
      for (const size of ["sm", "md"] as const) {
        const { container, unmount } = render(<SourceMark source={src} size={size} />);
        expect(screen.getByRole("img", { name: SOURCE_LABELS[src] })).toBe(container.firstElementChild);
        expect(container.textContent).toBe("");
        expectMarks(container);
        unmount();
      }
    }
  });

  it("local metadata: document glyph + short word (Local / ComicInfo; md Local file / ComicInfo), plain text, no badge", () => {
    const words = { sm: ["ComicInfo", "Local"], md: ["ComicInfo", "Local file"] };
    for (const size of ["sm", "md"] as const) {
      LOCAL.forEach((src, i) => {
        const { container, unmount } = render(<SourceMark source={src} size={size} />);
        expect(container.querySelector("img")).toBeNull();
        expect(container.querySelector("i")!.className).toContain("icon-[solar--document-text-bold-duotone]");
        expect(container).toHaveTextContent(new RegExp(`^${words[size][i]}$`));
        expectMarks(container);
        unmount();
      });
    }
  });

  it("md logos are taller than sm logos", () => {
    const md = render(<SourceMark source="gcd" size="md" />);
    expect((md.container.firstElementChild as HTMLElement).style.height).toBe("24px");
    md.unmount();
    const sm = render(<SourceMark source="gcd" size="sm" />);
    expect((sm.container.firstElementChild as HTMLElement).style.height).toBe("20px");
  });
});

describe("source logo assets", () => {
  const files: Record<string, string> = { comicvine: "cv", metron: "metron", gcd: "gcd", locg: "locg" };
  it.each(Object.entries(files))("%s: one currentColor path, no colours, images or text", (_src, id) => {
    const svg = fs.readFileSync(path.resolve(__dirname, `../../../../../../assets/sources/${id}.svg`), "utf8");
    expect(svg.match(/<path\b/g)).toHaveLength(1);
    expect(svg).toContain('fill="currentColor"');
    expect(svg).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(|stroke|<image|<text|<rect|<g\b|gradient|style=|opacity/);
    expect(svg.match(/fill="[^"]*"/g)).toEqual(['fill="currentColor"']);
    expect(svg).toMatch(/viewBox="[\d. ]+"/);
  });
  it.each(Object.entries(files))("%s: the source map's aspect equals the file's viewBox width / height", (src, id) => {
    const svg = fs.readFileSync(path.resolve(__dirname, `../../../../../../assets/sources/${id}.svg`), "utf8");
    const [, , w, h] = svg.match(/viewBox="([\d. ]+)"/)![1].split(" ").map(Number);
    expect(SOURCE_LOGO_ASPECT[src as keyof typeof SOURCE_LOGO_ASPECT]).toBeCloseTo(w / h, 2);
  });
  it("LoCG is the traced official wordmark: wide (about 5:1), much more detailed than the old 'LCG' fallback trace", () => {
    const svg = fs.readFileSync(path.resolve(__dirname, "../../../../../../assets/sources/locg.svg"), "utf8");
    expect(SOURCE_LOGO_ASPECT.locg).toBeGreaterThan(4.5);
    expect(svg.length).toBeGreaterThan(8000);
  });
  it("every provider has a mask asset and an aspect", () => {
    for (const s of PROVIDERS) {
      expect(SOURCE_LOGO[s]).toBeTruthy();
      expect(SOURCE_LOGO_ASPECT[s]).toBeGreaterThan(0);
    }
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
    expect(SOURCE_GLYPH.comicvine).toBeUndefined();
    expect(Object.values(sourceGlyph).join(" ")).not.toContain("library");
    for (const s of SOURCE_ORDER) {
      if (s !== "comicvine") expect(SOURCE_GLYPH[s]).toBeDefined();
      if (s !== "comicvine") expect(Object.values(sourceGlyph)).toContain(SOURCE_GLYPH[s]);
      const m = (SOURCE_GLYPH[s] ?? "icon-[solar--document-text-bold-duotone]").match(/^icon-\[solar--([a-z0-9-]+-bold-duotone)\]$/);
      expect(m).not.toBeNull();
      expect(solar[m![1]]).toBeDefined();
      expect(Object.values(sourceMark)).toContain(SOURCE_MARK[s]);
      expect(SOURCE_LABELS[s]).toBeTruthy();
    }
    expect(SOURCE_MARK.comicvine).toBe("bg-comicvine");
    expect(SOURCE_MARK.comicInfo).toBe(SOURCE_MARK.inferredMetadata);
  });
});

describe("no colour dots", () => {
  it("no swatch / dot anywhere; source colour only on the selected-value accent and column underline", () => {
    const { container } = render(
      <>
        {header()}
        <ReconcilerBody state={state} activeSources={all} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />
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
    expectMarks(container);
  });
});

describe("source identity in the drawer", () => {
  it("Use all: one real <button> per column header (after the source mark, down-arrow glyph), accessible name 'Use all from <full name>'; no 'Use all from' row, no badges", async () => {
    const onSetBaseSource = jest.fn();
    render(<ReconcilerBody state={state} activeSources={all} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} onSetBaseSource={onSetBaseSource} />);
    const columns = screen.getByTestId("reconciler-source-columns");
    const useAll = within(columns).getAllByRole("button");
    expect(useAll.map((b) => b.getAttribute("aria-label"))).toEqual(SOURCE_ORDER.map((s) => `Use all from ${SOURCE_LABELS[s]}`));
    for (const [i, s] of SOURCE_ORDER.entries()) {
      const b = useAll[i];
      expect(b.tagName).toBe("BUTTON");
      expect(b.className).toContain("focus-visible:ring-2");
      expect(b).toHaveTextContent(/^Use all$/);
      expect(b.querySelector("i")!.className).toContain("icon-[solar--arrow-down-linear]");
      expect(b.querySelector("i")).toHaveAttribute("aria-hidden", "true");
      // Same header cell as the source mark, after it, above the coloured underline.
      const cell = b.closest(`span.flex-col`)!;
      expect(cell.querySelector(`[data-source-mark="${s}"]`)!.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(cell.querySelector(`[data-accent="${s}"]`)).not.toBeNull();
      // Centred in the column; the underline stays full width.
      expect(cell.className).toContain("text-center");
      expect(b.parentElement!.className).toContain("justify-center");
      expect(b.parentElement!.className).toContain("self-center");
      expect(cell.querySelector(`[data-accent="${s}"]`)!.className).toContain("w-full");
    }
    expect(screen.queryByTestId("reconciler-controls")).not.toBeInTheDocument();
    expect(document.body.querySelector("[data-mark-tile], [data-source-chip]")).toBeNull();
    await userEvent.click(useAll[1]);
    expect(onSetBaseSource).toHaveBeenCalledWith(SOURCE_ORDER[1]);
    expectMarks(document.body);
  });

  it("Use all is absent with a single source or no handler", () => {
    const one = render(<ReconcilerBody state={state} activeSources={[all[0]]} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} onSetBaseSource={jest.fn()} />);
    expect(within(screen.getByTestId("reconciler-source-columns")).queryByRole("button")).toBeNull();
    // Single-source header is centred in its bounded column too.
    expect(screen.getByTestId("reconciler-source-columns").querySelector(`[data-source-mark="${all[0]}"]`)!.parentElement!.className).toContain("justify-center");
    one.unmount();
    renderBody();
    expect(within(screen.getByTestId("reconciler-source-columns")).queryByRole("button")).toBeNull();
  });

  it("each column header is the source's mark (logo alone; local: glyph + word) over a 2px underline in its colour", () => {
    renderBody();
    const columns = screen.getByTestId("reconciler-source-columns");
    expect(Array.from(columns.querySelectorAll("[data-source-mark]")).map((s) => s.getAttribute("data-source-mark"))).toEqual(SOURCE_ORDER);
    expect(within(columns).getByRole("img", { name: "ComicVine" })).toHaveAttribute("title", "ComicVine");
    for (const s of PROVIDERS) expect(within(columns).getByRole("img", { name: SOURCE_LABELS[s] })).toBeInTheDocument();
    expect(columns).not.toHaveTextContent("ComicVine");
    expect(columns).toHaveTextContent("Local file");
    expect(columns).toHaveTextContent("ComicInfo");
    const lines = Array.from(columns.querySelectorAll<HTMLElement>("[data-accent]"));
    expect(lines.map((l) => l.getAttribute("data-accent"))).toEqual(SOURCE_ORDER);
    for (const l of lines) {
      expect(l.className).toContain("h-0.5");
      expect(l.className).toContain(SOURCE_MARK[l.getAttribute("data-accent") as keyof typeof SOURCE_MARK]);
    }
  });

  it("the selected value carries a 2px left accent in its source's colour; unselected values none", () => {
    renderBody();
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

  it("mixed-source lists mark each item with its source (logo alone, or glyph + word)", () => {
    renderBody();
    const characters = screen.getByRole("group", { name: "Characters" });
    expect(within(characters).getByRole("checkbox", { name: /Batman/ })).toBeInTheDocument();
    const creators = screen.getByRole("group", { name: "Credits" });
    expect(creators.querySelector('[data-source-mark="comicInfo"] i')!.className).toContain("document-text");
    expectMarks(document.body);
  });
});

describe("publisher values are plain text", () => {
  it("publisher and imprint show their text, no publisher logo", () => {
    const { container } = renderBody();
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
