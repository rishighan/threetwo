import fs from "fs";
import path from "path";
import React from "react";
import { render, screen, within } from "@testing-library/react";
import { ReconcilerBody } from "../ReconcilerBody";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { ReconcilerFooter } from "../ReconcilerFooter";
import { reconcilerType } from "../reconciler.utils";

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
  coverImage: scalar([["metron", "a.jpg"], ["inferredMetadata", "b.jpg"]], "inferredMetadata"),
};

const renderAll = (view: "side-by-side" | "merged") =>
  render(
    <div>
      <ReconcilerHeader
        identity="TMNT #1"
        summary={{ differ: 3, conflicts: 1, selected: 2 }}
        filter="all"
        onFilterChange={jest.fn()}
        view={view}
        onViewChange={jest.fn()}
        onReset={jest.fn()}
        onClose={jest.fn()}
        activeSources={["comicvine", "metron", "gcd", "inferredMetadata"] as any}
        onSetBaseSource={jest.fn()}
      />
      <ReconcilerBody
        state={state}
        filter="all"
        view={view}
        activeSources={["comicvine", "metron", "gcd", "inferredMetadata"] as any}
        onSelectScalar={jest.fn()}
        onToggleItem={jest.fn()}
      />
      <ReconcilerFooter unresolvedCount={1} canonicalRecord={{} as any} onCancel={jest.fn()} onSave={jest.fn()} />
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
      expect(label.className).toBe(reconcilerType.label);
      expect(label.className).toMatch(/\btext-sm\b.*\bfont-medium\b.*text-slate-700 dark:text-slate-300/);
    }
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
    const resolved = screen.getByRole("group", { name: "Publisher" });
    expect(resolved.className).toContain("border-l-transparent dark:border-l-transparent");
    expect(within(resolved).queryByText("Conflict")).not.toBeInTheDocument();
  });
});

describe("merged view value hierarchy", () => {
  it("the chosen value is text-sm regular in the strongest colour; its source marker and alternate source names are text-xs muted", () => {
    renderAll("merged");
    const row = screen.getByRole("group", { name: "Publisher" });
    const value = within(row).getAllByText("IDW")[0];
    expect(value.className).toContain(reconcilerType.value);
    expect(value.className).not.toMatch(/font-(medium|semibold|bold)/);
    expect(within(row).getByTestId("reconciler-chosen-source").className).toContain(reconcilerType.meta);
    const card = within(row).getByRole("button", { name: "Metron: IDW Publishing" });
    expect(card.className).toMatch(/\btext-sm\b/);
    expect(card.querySelector('[aria-hidden="true"]')!.className).toContain(reconcilerType.meta);
  });
});
