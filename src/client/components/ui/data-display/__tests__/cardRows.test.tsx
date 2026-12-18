/**
 * One spacing rhythm for the rows under a `vertical-2` card (owner 2026-12-17: "consistent ACROSS all variations of the card").
 * Carda owns the spacing (`cardRows`); sites wrap each row in `CardRow` and never add spacing of their own.
 */
import fs from "fs";
import path from "path";
import React from "react";
import { render, screen } from "@testing-library/react";
import Card, { CardRow, cardRows } from "../Carda";

const PAGES = path.resolve(__dirname, "../../../pages");
const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : walk(full);
    return /\.tsx$/.test(e.name) ? [full] : [];
  });
const cardSites = walk(PAGES).filter((f) => /orientation=\{?"vertical-2"/.test(fs.readFileSync(f, "utf8")));
/** A margin, padding or gap class: spacing belongs to `cardRows`, not to the site. */
const SPACING = /(^|\s)-?(m|p)[trblxy]?-\S+|(^|\s)(gap|space)-/;

describe("card rows", () => {
  it("the body spaces its rows and pads the bottom; each row spaces its items", () => {
    render(
      <Card orientation="vertical-2" title="Batman" hasDetails>
        <CardRow>first</CardRow>
        <CardRow className="justify-end">second</CardRow>
      </Card>,
    );
    const first = screen.getByText("first");
    expect(first.parentElement!.className).toBe(cardRows.body);
    expect(first.className).toBe(cardRows.row);
    expect(screen.getByText("second").className).toBe(`${cardRows.row} justify-end`);
  });

  it("a tight badge row follows a text row at a quarter of the row gap (-mt-3 on the 16px gap = 4px)", () => {
    render(<Card orientation="vertical-2" title="Batman" hasDetails><CardRow>text</CardRow><CardRow tight>badges</CardRow></Card>);
    expect(screen.getByText("badges").className).toBe(`${cardRows.row} -mt-3`);
    expect(cardRows.body).toContain("gap-4");
  });

  it("without a title the body adds the title's top padding", () => {
    render(<Card orientation="vertical-2" hasDetails><CardRow>only</CardRow></Card>);
    expect(screen.getByText("only").parentElement!.className).toBe(`${cardRows.body} pt-3`);
  });

  it("every page with a vertical-2 card uses CardRow and passes it no spacing classes", () => {
    expect(cardSites.length).toBeGreaterThanOrEqual(5);
    const bad = cardSites.flatMap((f) => {
      const src = fs.readFileSync(f, "utf8");
      const rowClasses = [...src.matchAll(/<CardRow className="([^"]*)"/g)].map((m) => m[1]);
      if (!src.includes("<CardRow")) return [`${path.basename(f)}: no CardRow`];
      return rowClasses.filter((c) => SPACING.test(c)).map((c) => `${path.basename(f)}: "${c}"`);
    });
    expect(bad).toEqual([]);
  });
});
