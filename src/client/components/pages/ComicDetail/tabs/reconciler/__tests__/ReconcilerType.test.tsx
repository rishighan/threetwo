import { conflictShade } from "../../../../../ui/foundations";
import fs from "fs";
import path from "path";
import React from "react";
import { render, screen, within } from "@testing-library/react";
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

const renderAll = (view: "side-by-side" | "merged") =>
  render(
    <div>
      <ReconcilerHeader
        identity="TMNT #1"
        summary={{ differ: 3, conflicts: 1 }}
        view={view}
        onViewChange={jest.fn()}
        onClose={jest.fn()}
        activeSources={["comicvine", "metron", "gcd", "inferredMetadata"] as any}
        onSetBaseSource={jest.fn()}
      />
      <ReconcilerBody
        state={state}
        view={view}
        activeSources={["comicvine", "metron", "gcd", "inferredMetadata"] as any}
        onSelectScalar={jest.fn()}
        onToggleItem={jest.fn()}
      />
      <ReconcilerFooter unresolvedCount={1} canonicalRecord={{} as any} onCancel={jest.fn()} onSave={jest.fn()} onReset={jest.fn()} />
    </div>,
  );

describe.each(["side-by-side", "merged"] as const)("reconciler type roles (%s)", (view) => {
  it("only the title (h2, text-xl) and group headings (h3, text-lg) are larger than text-sm", () => {
    renderAll(view);
    const large = Array.from(document.querySelectorAll<HTMLElement>("[class]")).filter((el) =>
      /\btext-(base|lg|xl|[2-9]xl)\b/.test(el.className),
    );
    const tags = large.map((el) => `${el.tagName}.${el.className.match(/text-(lg|xl)/)?.[0]}`);
    expect(tags[0]).toBe("H2.text-xl");
    expect(tags.slice(1)).toEqual(screen.getAllByRole("heading", { level: 3 }).map(() => "H3.text-lg"));
    expect(tags.length).toBeGreaterThan(2);
  });

  it("every field label is text-sm medium slate-700/300, incl. Cover Image; none is bigger than its value", () => {
    renderAll(view);
    for (const name of ["Issue Number", "Publisher", "Cover Image"]) {
      const label = document.getElementById(screen.getByRole("group", { name }).getAttribute("aria-labelledby")!)!;
      expect(label.className).toBe(`${reconcilerType.label} min-w-0 truncate`);
      expect(label.className).toMatch(/\btext-sm\b.*\bfont-medium\b.*text-slate-700 dark:text-slate-300/);
    }
  });

  it("cover thumbnails are larger (cells h-42, merged chosen h-60), contained, rounded, alt = field + source", () => {
    const { container } = renderAll(view);
    const row = container.querySelector('[data-field="coverImage"]') as HTMLElement;
    const imgs = Array.from(row.querySelectorAll("img")).filter((i) => !i.hasAttribute("data-source-mark") && i.getAttribute("alt") !== "");
    expect(imgs.length).toBeGreaterThanOrEqual(2);
    for (const img of imgs) {
      expect(img.className).toMatch(/\bh-(42|60)\b/);
      expect(img.className).not.toMatch(/\bh-(28|40)\b/);
      expect(img.className).toContain("object-contain");
      expect(img.className).toContain("max-w-full");
      expect(img.className).toContain("rounded");
      expect(img.getAttribute("alt")).toMatch(/^Cover Image from (Metron|Local File)$/);
    }
    for (const b of Array.from(row.querySelectorAll("button"))) expect(b.querySelector('img:not([alt=""])')!.className).toContain("h-42");
    if (view === "merged") expect(imgs.some((i) => i.className.includes("h-60"))).toBe(true);
  });

  it("only conflict rows carry the faint amber gradient (same amber as the rule), no other row is tinted", () => {
    const { container } = renderAll(view);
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
    expect(conflictShade).toContain("to-transparent");
  });

  it("the conflict marker is one sm warning Badge on the label line plus a quiet left rule", () => {
    renderAll(view);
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

describe("merged view value hierarchy", () => {
  it("the chosen value is text-sm regular in the strongest colour; its source marker and alternate source names are text-xs muted", () => {
    renderAll("merged");
    const row = screen.getByRole("group", { name: "Title" });
    const value = within(row).getAllByText("I Am Bane")[0];
    expect(value.className).toContain(reconcilerType.value);
    expect(value.className).not.toMatch(/font-(medium|semibold|bold)/);
    expect(within(row).getByTestId("reconciler-chosen-source").className).toContain(reconcilerType.meta);
    const card = within(row).getByRole("button", { name: "Metron: Bane" });
    expect(card.className).toMatch(/\btext-sm\b/);
    expect(card.querySelector('[aria-hidden="true"]')!.className).toContain(reconcilerType.meta);
  });
});

describe.each(["side-by-side", "merged"] as const)("label line (%s)", (view) => {
  it("never shows the ComicInfo key, not even as a tooltip; the label's title is its own full name", () => {
    renderAll(view);
    const label = document.getElementById("reconciler-issueNumber-label")!;
    expect(label).toHaveAttribute("title", "Issue Number");
    expect(document.body.innerHTML).not.toContain("ComicInfo: ");
    expect(document.querySelector(".font-hasklig")).toBeNull();
    expect(screen.queryByText("number", { exact: true })).not.toBeInTheDocument();
    // the row's accessible name is still just the label
    expect(screen.getByRole("group", { name: "Issue Number" })).toBeInTheDocument();
  });
});

describe.each(["side-by-side", "merged"] as const)("selected state (%s)", (view) => {
  it("the picked value has the slate selected look, a check glyph and aria-pressed; the others are quiet", () => {
    renderAll(view);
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
    renderAll(view);
    const row = screen.getByRole("group", { name: "Issue Number" });
    for (const b of within(row).getAllByRole("button")) {
      expect(b).toHaveAttribute("aria-pressed", "false");
      expect(b.querySelector("i[class*=\"check-circle\"]")).toBeNull();
    }
    if (view === "side-by-side") {
      expect(within(row).getByTestId("reconciler-pick-hint")).toHaveTextContent("Pick one");
      expect(within(row).getByTestId("reconciler-pick-hint").className).toBe(reconcilerType.meta);
      expect(within(screen.getByRole("group", { name: "Publisher" })).queryByText("Pick one")).not.toBeInTheDocument();
    } else {
      expect(within(row).getByText("Choose a value")).toBeInTheDocument();
    }
  });

  it("side-by-side cells put the check on the value's own line", () => {
    if (view !== "side-by-side") return;
    renderAll(view);
    const picked = within(screen.getByRole("group", { name: "Publisher" })).getByRole("button", { name: "Grand Comics Database: IDW" });
    expect(picked.className).toContain("flex-row");
    // the check is the value line's last visible part; only the decorative source accent follows it
    expect(picked.lastElementChild).toHaveAttribute("data-accent", "gcd");
    expect(picked.lastElementChild!.previousElementSibling!.tagName).toBe("I");
  });
});

describe("control row and type sizes", () => {
  it("every control chip is the compact ChoiceChip sm (text-xs, Button sm height), never text-sm", () => {
    renderAll("side-by-side");
    for (const radio of screen.getAllByRole("radio")) {
      const chip = radio.nextElementSibling as HTMLElement;
      expect(chip.className).toContain("px-2.5 py-1.5 text-xs leading-[18px]");
      expect(chip.className).not.toMatch(/\btext-sm\b/);
    }
    expect(screen.getAllByRole("radio")).toHaveLength(2);
  });

  it("one quiet line: the view switch (sr-only legend, no visible 'View' micro-label), then 'Use all from [logos]' right-aligned; no filter", () => {
    renderAll("side-by-side");
    const controls = screen.getByTestId("reconciler-controls");
    const [viewSwitch, useAll] = Array.from(controls.children) as HTMLElement[];
    expect(controls.children).toHaveLength(2);
    expect(viewSwitch).toBe(screen.getByRole("group", { name: "View" }));
    expect(viewSwitch.querySelector("legend")!.className).toContain("sr-only");
    expect(within(viewSwitch).queryByText("View", { selector: "span" })).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Show fields" })).not.toBeInTheDocument();
    expect(useAll).toHaveAttribute("aria-label", "Use all values from one source");
    expect(useAll.className).toContain("ml-auto");
    expect(within(useAll).getByText("Use all from").className).toBe(reconcilerType.meta);
    for (const b of within(useAll).getAllByRole("button")) expect(b.querySelector("[data-source-mark] > span")!.className).toMatch(/\btext-xs\b/);
  });

  it("title : group heading : label : value : meta = xl : lg : sm : sm : xs; group headings carry no count", () => {
    renderAll("side-by-side");
    expect(screen.getByRole("heading", { level: 2 }).className).toMatch(/\btext-xl\b/);
    const h3 = screen.getAllByRole("heading", { level: 3 })[0];
    expect(h3.className).toMatch(/\btext-lg\b/);
    expect(h3.querySelector("span")).toBeNull();
    expect(reconcilerType.label).toMatch(/\btext-sm\b/);
    expect(reconcilerType.value).toMatch(/\btext-sm\b/);
    expect(reconcilerType.meta).toMatch(/\btext-xs\b/);
  });
});
