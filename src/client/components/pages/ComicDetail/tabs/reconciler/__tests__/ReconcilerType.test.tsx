import { conflictShade } from "../../../../../ui/foundations";
import fs from "fs";
import path from "path";
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ReconcilerBody } from "../ReconcilerBody";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { ReconcilerFooter } from "../ReconcilerFooter";
import { OPTION_SELECTED, reconcilerType } from "../reconciler.utils";

const DIR = path.resolve(__dirname, "..");
const sources = () =>
  fs
    .readdirSync(DIR)
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => ({ f, src: fs.readFileSync(path.join(DIR, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "") }));

describe("reconciler type scale (source)", () => {
  it("uses no heading-size or base text classes: the title and group headings come from SectionHeading", () => {
    const bad = sources().flatMap(({ f, src }) => (src.match(/\btext-(base|lg|xl|[2-9]xl)\b/g) ?? []).map((m) => `${f}: ${m}`));
    expect(bad).toEqual([]);
  });

  it("group headings use SectionHeading size=\"sm\" (the only place 16px appears)", () => {
    const body = sources().find(({ f }) => f === "ReconcilerBody.tsx")!.src;
    expect(body).toMatch(/<SectionHeading[^>]*level=\{3\}[^>]*size="sm"/);
  });

  it("uses no arbitrary sizes (text-[..], [..px])", () => {
    const bad = sources().flatMap(({ f, src }) => (src.match(/text-\[[^\]]*\]|\[[0-9.]+px\]/g) ?? []).map((m) => `${f}: ${m}`));
    expect(bad).toEqual([]);
  });
});

const scalar = (values: Array<[string, string]>, selectedSource: string | null = null) => ({
  kind: "scalar",
  candidates: values.map(([source, value]) => ({ source, value })),
  selectedSource,
  userValue: undefined,
});
const state: any = {
  issueNumber: scalar([["comicvine", "12"], ["metron", "012"]]),
  publisher: scalar([["metron", "IDW Publishing"], ["gcd", "IDW"]], "gcd"),
  title: scalar([["comicvine", "I Am Bane"], ["metron", "Bane"]], "comicvine"),
  coverImage: scalar([["metron", "a.jpg"], ["inferredMetadata", "b.jpg"]], "inferredMetadata"),
};

const renderAll = () =>
  render(
    <div>
      <ReconcilerHeader
        identity="TMNT #1"
        summary={{ differ: 3, conflicts: 1 }}
        onClose={jest.fn()}
      />
      <ReconcilerBody
        state={state}
        activeSources={["comicvine", "metron", "gcd", "inferredMetadata"] as any}
        onSelectScalar={jest.fn()}
        onToggleItem={jest.fn()}
        onSetBaseSource={jest.fn()}
      />
      <ReconcilerFooter unresolvedCount={1} canonicalRecord={{} as any} onCancel={jest.fn()} onSave={jest.fn()} onReset={jest.fn()} />
    </div>,
  );

describe("reconciler type roles", () => {
  it("only the title (h2, text-xl) and group headings (h3, text-base) are larger than text-sm", () => {
    renderAll();
    const large = Array.from(document.querySelectorAll<HTMLElement>("[class]")).filter((el) =>
      /\btext-(base|lg|xl|[2-9]xl)\b/.test(el.className),
    );
    const tags = large.map((el) => `${el.tagName}.${el.className.match(/text-(base|lg|xl)/)?.[0]}`);
    expect(tags[0]).toBe("H2.text-xl");
    expect(tags.slice(1)).toEqual(screen.getAllByRole("heading", { level: 3 }).map(() => "H3.text-base"));
    expect(tags.length).toBeGreaterThan(2);
  });

  it("every field label is text-sm medium slate-700/300, incl. Cover Image; none is bigger than its value", () => {
    renderAll();
    for (const name of ["Issue Number", "Publisher", "Cover Image"]) {
      const label = document.getElementById(screen.getByRole("group", { name }).getAttribute("aria-labelledby")!)!;
      expect(label.className).toBe(`${reconcilerType.label} min-w-0 truncate`);
      expect(label.className).toMatch(/\btext-sm\b.*\bfont-medium\b.*text-slate-700 dark:text-slate-300/);
    }
  });

  it("cover thumbnails are larger (cells h-42), contained, rounded, alt = field + source", () => {
    const { container } = renderAll();
    const row = container.querySelector('[data-field="coverImage"]') as HTMLElement;
    const imgs = Array.from(row.querySelectorAll("img")).filter((i) => !i.hasAttribute("data-source-mark") && i.getAttribute("alt") !== "");
    expect(imgs.length).toBeGreaterThanOrEqual(2);
    for (const img of imgs) {
      expect(img.className).toMatch(/\bh-42\b/);
      expect(img.className).not.toMatch(/\bh-(28|40|60)\b/);
      expect(img.className).toContain("object-contain");
      expect(img.className).toContain("max-w-full");
      expect(img.className).toContain("rounded");
      expect(img.getAttribute("alt")).toMatch(/^Cover Image from (Metron|Local File)$/);
    }
    for (const b of Array.from(row.querySelectorAll("button"))) expect(b.querySelector('img:not([alt=""])')!.className).toContain("h-42");
  });

  it("only conflict rows carry the faint amber gradient (same amber as the rule), no other row is tinted", () => {
    const { container } = renderAll();
    const rows = Array.from(container.querySelectorAll<HTMLElement>("[data-field]"));
    expect(rows.some((r) => r.hasAttribute("data-conflict"))).toBe(true);
    expect(rows.some((r) => !r.hasAttribute("data-conflict"))).toBe(true);
    for (const r of rows) {
      const shaded = r.className.includes(conflictShade);
      expect(shaded).toBe(r.hasAttribute("data-conflict"));
      expect(/\bbg-/.test(r.className.replace(conflictShade, ""))).toBe(false);
    }
    expect(conflictShade).toContain("bg-linear-to-r");
    expect(conflictShade).toContain("from-amber-500/[0.07]");
    expect(conflictShade).toContain("dark:from-amber-500/10");
    expect(conflictShade).toContain("via-amber-500/[0.03]");
    expect(conflictShade).toContain("dark:via-amber-500/[0.04]");
    expect(conflictShade).toContain("to-transparent");
    expect(conflictShade).not.toMatch(/\bto-\d+%/);
  });

  it("the conflict marker is one sm warning Badge on the label line plus a quiet left rule", () => {
    renderAll();
    const row = screen.getByRole("group", { name: "Issue Number" });
    expect(row).toHaveAttribute("data-conflict", "true");
    expect(row.className).toContain("border-l-amber-600");
    const badge = within(row).getByText("Conflict").parentElement!;
    expect(badge.className).toMatch(/\btext-xs\b/);
    expect(badge.className).toContain("py-0.5"); // size="sm": 20px high, the text-sm label line height
    expect(badge.querySelector("i")!.className).toContain("danger-triangle");
    // same line as the label
    expect(badge.parentElement).toBe(document.getElementById("reconciler-issueNumber-label")!.parentElement);
    // one line, deterministically: the line never wraps, the label truncates, the badge never shrinks
    expect(badge.parentElement!.className).toContain("flex-nowrap");
    expect(badge.className).toContain("shrink-0");
    const resolved = screen.getByRole("group", { name: "Publisher" });
    expect(resolved.className).toContain("border-l-transparent dark:border-l-transparent");
    expect(within(resolved).queryByText("Conflict")).not.toBeInTheDocument();
  });
});

describe("label line", () => {
  it("never shows the ComicInfo key, not even as a tooltip; the label's title is its own full name", () => {
    renderAll();
    const label = document.getElementById("reconciler-issueNumber-label")!;
    expect(label).toHaveAttribute("title", "Issue Number");
    expect(document.body.innerHTML).not.toContain("ComicInfo: ");
    expect(document.querySelector(".font-hasklig")).toBeNull();
    expect(screen.queryByText("number", { exact: true })).not.toBeInTheDocument();
    // the row's accessible name is still just the label
    expect(screen.getByRole("group", { name: "Issue Number" })).toBeInTheDocument();
  });
});

describe("selected state", () => {
  it("the picked value has the slate selected look, a check glyph and aria-pressed; the others are quiet", () => {
    renderAll();
    const row = screen.getByRole("group", { name: "Publisher" });
    const picked = within(row).getByRole("button", { name: "Grand Comics Database: IDW" });
    const other = within(row).getByRole("button", { name: "Metron: IDW Publishing" });
    expect(picked).toHaveAttribute("aria-pressed", "true");
    expect(picked.className).toContain(OPTION_SELECTED);
    expect(picked.querySelector("i[class*=\"check-circle\"]")).not.toBeNull();
    expect(other).toHaveAttribute("aria-pressed", "false");
    expect(other.className).not.toContain("ring-slate-700");
    expect(other.querySelector("i[class*=\"check-circle\"]")).toBeNull();
  });

  it("an unresolved conflict presses nothing and says so", () => {
    renderAll();
    const row = screen.getByRole("group", { name: "Issue Number" });
    for (const b of within(row).getAllByRole("button")) {
      expect(b).toHaveAttribute("aria-pressed", "false");
      expect(b.querySelector("i[class*=\"check-circle\"]")).toBeNull();
    }
    expect(within(row).getByTestId("reconciler-pick-hint")).toHaveTextContent("Pick one");
    expect(within(row).getByTestId("reconciler-pick-hint").className).toBe(reconcilerType.meta);
    expect(within(screen.getByRole("group", { name: "Publisher" })).queryByText("Pick one")).not.toBeInTheDocument();
  });

  it("cells put the check on the value's own line", () => {
    renderAll();
    const picked = within(screen.getByRole("group", { name: "Publisher" })).getByRole("button", { name: "Grand Comics Database: IDW" });
    expect(picked.className).toContain("flex-row");
    // the check is the value line's last visible part; only the decorative source accent follows it
    expect(picked.lastElementChild).toHaveAttribute("data-accent", "gcd");
    expect(picked.lastElementChild!.previousElementSibling!.tagName).toBe("I");
  });
});

describe("title zone and type sizes", () => {
  it("no control row: no 'Use all from' line, no view switch, no filter", () => {
    renderAll();
    expect(screen.queryByTestId("reconciler-controls")).not.toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Show fields" })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Use all values from one source" })).not.toBeInTheDocument();
  });

  it("title : group heading : label : value : meta = xl : base : sm : sm : xs; group headings carry no count", () => {
    renderAll();
    expect(screen.getByRole("heading", { level: 2 }).className).toMatch(/\btext-xl\b/);
    const h3 = screen.getAllByRole("heading", { level: 3 })[0];
    expect(h3.className).toMatch(/\btext-base\b/);
    expect(h3.className).not.toMatch(/\btext-lg\b/);
    expect(h3.querySelector("span")).toBeNull();
    expect(reconcilerType.label).toMatch(/\btext-sm\b/);
    expect(reconcilerType.value).toMatch(/\btext-sm\b/);
    expect(reconcilerType.meta).toMatch(/\btext-xs\b/);
  });
});

describe("values wrap, never truncate", () => {
  it("value cells wrap long text top-aligned, with the check reserved top-right; no truncation classes", () => {
    renderAll();
    const picked = within(screen.getByRole("group", { name: "Publisher" })).getByRole("button", { name: "Grand Comics Database: IDW" });
    const other = within(screen.getByRole("group", { name: "Publisher" })).getByRole("button", { name: "Metron: IDW Publishing" });
    for (const cell of [picked, other]) {
      expect(cell.className).toContain("items-start");
      expect(cell.className).toContain("py-1.5"); // min height for short values unchanged
      expect(cell.className).not.toMatch(/truncate|text-ellipsis|line-clamp/);
      const value = cell.querySelector("span:not(.sr-only)")!;
      expect(value.className).toContain("whitespace-normal");
      expect(value.className).toContain("break-words");
      expect(value.className).toContain("min-w-0");
      expect(value.className).not.toMatch(/truncate|text-ellipsis|line-clamp/);
    }
    const check = picked.querySelector('i[class*="check-circle"]')!;
    expect(check.className).toContain("shrink-0");
    expect(check.className).toContain("mt-0.5");
    expect(picked.className).toContain("gap-2");
  });

  it("source words share one role in the column headers; each header's Use all is text-xs", () => {
    renderAll();
    const cols = screen.getByTestId("reconciler-source-columns");
    expect(cols.children[1].className).toContain(reconcilerType.sourceWord);
    for (const b of within(cols).getAllByRole("button")) expect(b.className).toContain("text-xs");
  });
});

describe("cover conflict wording", () => {
  const renderCovers = (selected: string | null) =>
    render(
      <ReconcilerBody
        state={{ coverImage: scalar([["metron", "a.jpg"], ["comicvine", "b.jpg"]], selected), issueNumber: state.issueNumber } as any}
        activeSources={["comicvine", "metron"] as any}
        onSelectScalar={jest.fn()}
        onToggleItem={jest.fn()}
      />,
    );

  it("an unresolved cover conflict is worded as a quality choice, with the Conflict badge", () => {
    renderCovers(null);
    const row = screen.getByRole("group", { name: "Cover Image" });
    expect(within(row).getByText("Conflict")).toBeInTheDocument();
    expect(within(row).getByTestId("reconciler-conflict-note")).toHaveTextContent("Covers differ \u2014 pick the best quality");
    expect(within(row).getByTestId("reconciler-pick-hint")).toHaveTextContent("Pick the best cover");
    // other conflicts keep the generic hint and have no note
    const other = screen.getByRole("group", { name: "Issue Number" });
    expect(within(other).getByTestId("reconciler-pick-hint")).toHaveTextContent("Pick one");
    expect(within(other).queryByTestId("reconciler-conflict-note")).toBeNull();
  });

  it("a resolved cover row shows neither the note nor the hint", () => {
    renderCovers("metron");
    const row = screen.getByRole("group", { name: "Cover Image" });
    expect(within(row).queryByTestId("reconciler-conflict-note")).toBeNull();
    expect(within(row).queryByTestId("reconciler-pick-hint")).toBeNull();
  });

  it("shows each cover's natural WxH (text-xs muted) once the image has loaded; nothing before", () => {
    renderCovers(null);
    const row = screen.getByRole("group", { name: "Cover Image" });
    expect(within(row).queryByTestId("reconciler-cover-size")).toBeNull();
    const imgs = Array.from(row.querySelectorAll("img"));
    Object.defineProperty(imgs[0], "naturalWidth", { value: 800 });
    Object.defineProperty(imgs[0], "naturalHeight", { value: 1200 });
    Object.defineProperty(imgs[1], "naturalWidth", { value: 400 });
    Object.defineProperty(imgs[1], "naturalHeight", { value: 600 });
    imgs.forEach((i) => fireEvent.load(i));
    const sizes = within(row).getAllByTestId("reconciler-cover-size");
    expect(sizes.map((e) => e.textContent).sort()).toEqual(["400x600", "800x1200"]);
    for (const e of sizes) expect(e.className).toBe(reconcilerType.meta);
  });
});

describe("empty ('No data') rows are lighter and thinner", () => {
  const emptyState: any = {
    genres: { kind: "array", items: [] },
    characters: { kind: "array", items: [{ itemKey: "a", displayValue: "Bane", source: "comicvine", selected: true }] },
    issueNumber: state.issueNumber,
  };
  const renderEmpty = () =>
    render(
      <ReconcilerBody state={emptyState} activeSources={["comicvine", "metron"] as any} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />,
    );

  it("an all-empty row has half the padding, a lighter label and text-xs 'No data', no box, and stays visible", () => {
    const { container } = renderEmpty();
    const empty = container.querySelector('[data-field="genres"]') as HTMLElement;
    const full = container.querySelector('[data-field="characters"]') as HTMLElement;
    expect(empty).toHaveAttribute("data-empty");
    expect(empty.className).toMatch(/\bpy-1\.5\b/);
    expect(empty.className).not.toMatch(/\bpy-3\b/);
    expect(full).not.toHaveAttribute("data-empty");
    expect(full.className).toMatch(/\bpy-3\b/);
    const label = document.getElementById(empty.getAttribute("aria-labelledby")!)!;
    expect(label.className).toContain(reconcilerType.emptyLabel);
    expect(label.className).toMatch(/\btext-sm\b.*\bfont-medium\b/);
    const nodata = within(empty).getByTestId("reconciler-no-data");
    expect(nodata).toBeVisible();
    expect(nodata.className).toBe(reconcilerType.emptyValue);
    expect(nodata.className).toMatch(/\btext-xs\b/);
    expect(empty.className).not.toMatch(/\bborder-(t|b|[xy])\b|\bbg-|\bring-/);
    expect(nodata.className).not.toMatch(/\bborder|\bbg-/);
    // a populated row keeps the normal label colour
    expect(document.getElementById(full.getAttribute("aria-labelledby")!)!.className).toContain(reconcilerType.label);
  });

  it("the lighter colour keeps at least 3:1 against the page in both themes (slate-500 on #f1f2f3 and #20252d)", () => {
    const lum = (hex: string) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const ratio = (a: string, b: string) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
    expect(reconcilerType.emptyLabel).toContain("text-slate-500 dark:text-slate-500");
    expect(ratio("#64748b", "#f1f2f3")).toBeGreaterThanOrEqual(3);
    expect(ratio("#64748b", "#20252d")).toBeGreaterThanOrEqual(3);
  });
});
