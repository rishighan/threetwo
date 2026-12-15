/** Smoke tests for the approved publisher logo mapping, component and assets. */
import fs from "fs";
import path from "path";
import React from "react";
import { render, screen } from "@testing-library/react";
import { PublisherLogo } from "../../primitives/PublisherLogo";
import { LIBRARY_SNAPSHOT, PUBLISHERS, normalisePublisherName, resolvePublisher } from "../../primitives/publishers/publisherMap";
import { publisherLogoUrls } from "../../primitives/publishers/logoUrls";

const ASSETS = path.resolve(__dirname, "../../../../assets/publishers");

describe("resolvePublisher", () => {
  it("resolves the real names found in the library", () => {
    for (const { raw } of LIBRARY_SNAPSHOT.names) expect(resolvePublisher(raw)?.id).toBe("idw");
  });

  it.each([
    ["DC Comics", "dc"],
    ["dc", "dc"],
    ["D.C. Comics", "dc"],
    ["DC Entertainment", "dc"],
    ["  Marvel   Comics, Inc. ", "marvel"],
    ["MARVEL", "marvel"],
    ["Marvel Comics Group", "marvel"],
    ["The Dark Horse Comics LLC", "dark-horse"],
    ["Dark Horse", "dark-horse"],
    ["BOOM! Studios", "boom"],
    ["Boom Studios", "boom"],
    ["Image Comics", "image"],
    ["Kodansha Comics", "kodansha"],
    ["Fantagraphics Books", "fantagraphics"],
    ["Valiant Entertainment", "valiant"],
    ["Archie Comic Publications, Inc.", "archie"],
    ["Abrams ComicArts", "abrams-comicarts"],
    ["Vertigo", "vertigo"],
    ["DC Vertigo", "vertigo"],
    ["Viz Media LLC", "viz"],
    ["Drawn and Quarterly", "drawn-and-quarterly"],
    ["Drawn & Quarterly", "drawn-and-quarterly"],
    ["Tokyo Pop", "tokyopop"],
    ["Seven Seas Entertainment", "seven-seas"],
  ])("resolves %p to %p", (raw, id) => {
    expect(resolvePublisher(raw)?.id ?? null).toBe(id);
  });

  it("keeps Vertigo and DC separate", () => {
    expect(resolvePublisher("Vertigo")?.id).not.toBe(resolvePublisher("DC Comics")?.id);
  });

  it("returns null for unknown, empty and nullish names", () => {
    expect(resolvePublisher("Acme Funnies")).toBeNull();
    expect(resolvePublisher("")).toBeNull();
    expect(resolvePublisher("   ")).toBeNull();
    expect(resolvePublisher(undefined)).toBeNull();
    expect(resolvePublisher(null)).toBeNull();
    expect(normalisePublisherName("Comics")).toBe("comics");
  });

  it("has unique ids and at most 35 publishers", () => {
    expect(new Set(PUBLISHERS.map((p) => p.id)).size).toBe(PUBLISHERS.length);
    expect(PUBLISHERS.length).toBeLessThanOrEqual(35);
  });
});

describe("PublisherLogo", () => {
  it("renders a labelled image for a known publisher and for any alias", () => {
    render(<PublisherLogo name="DC Entertainment" size="lg" />);
    const logo = screen.getByRole("img", { name: "DC Comics" });
    expect(logo).toHaveAttribute("data-publisher", "dc");
    expect(logo).toHaveStyle({ height: "24px" });
  });

  it("renders nothing for an unknown publisher when decorative (the name is written next to it)", () => {
    const { container } = render(<PublisherLogo name="Acme Funnies" decorative />);
    expect(container.firstChild).toBeNull();
  });

  it("is hidden from assistive tech when decorative", () => {
    const { container } = render(<PublisherLogo name="Marvel" decorative />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("falls back to the name as text for a known publisher without a logo and for an unknown one", () => {
    const { rerender } = render(<PublisherLogo name="Avatar Press" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Avatar Press")).toBeInTheDocument();
    rerender(<PublisherLogo name="Acme Funnies" />);
    expect(screen.getByText("Acme Funnies")).toBeInTheDocument();
  });
});

describe("PublisherLogo is a transparent silhouette", () => {
  it("has no background plate, uses the surrounding text colour, and keeps the accessible name", () => {
    render(<PublisherLogo name="Marvel" />);
    const logo = screen.getByRole("img", { name: "Marvel Comics" });
    expect(logo).not.toHaveAttribute("data-plate");
    expect(logo.className).toMatch(/bg-current/);
    expect(logo.className).not.toMatch(/rounded|bg-white|bg-slate/);
    expect(logo.className).toMatch(/text-slate-900 dark:text-slate-100/);
  });

  it("lets a site override the colour with colorClassName, which replaces the default pair", () => {
    render(<PublisherLogo name="Marvel" colorClassName="text-slate-900" />);
    const cls = screen.getByRole("img", { name: "Marvel Comics" }).className;
    expect(cls).toMatch(/text-slate-900/);
    expect(cls).not.toMatch(/dark:text-slate-100/);
  });

  it("keeps the default colour when only className (layout) is given", () => {
    render(<PublisherLogo name="Marvel" className="mt-2" />);
    const cls = screen.getByRole("img", { name: "Marvel Comics" }).className;
    expect(cls).toMatch(/mt-2/);
    expect(cls).toMatch(/text-slate-900 dark:text-slate-100/);
  });
});

describe("publisher logo assets", () => {
  const files = fs.readdirSync(ASSETS).filter((f) => f.endsWith(".svg"));

  it("has logo files", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)("%s is monochrome, self-contained and viewBox-normalised", (file) => {
    const svg = fs.readFileSync(path.join(ASSETS, file), "utf8");
    expect(svg).toMatch(/viewBox="[^"]+"/);
    expect(svg).not.toMatch(/<(image|script|style|use|text|foreignObject|linearGradient|radialGradient|filter|mask|clipPath)\b/i);
    expect(svg).not.toMatch(/\son[a-z]+=/i);
    expect(svg.replace('xmlns="http://www.w3.org/2000/svg"', "")).not.toMatch(/href=|src=|url\(|https?:/i);
    const colours = [...svg.matchAll(/\b(?:fill|stroke|stop-color|color)="([^"]*)"/g)].map((m) => m[1]);
    expect(colours.length).toBeGreaterThan(0);
    for (const c of colours) expect(["currentColor", "none"]).toContain(c);
    expect(svg).not.toMatch(/style=/);
    expect(svg.length).toBeLessThan(14000);
    expect((svg.match(/<path\b/g) ?? []).length).toBe(1);
  });

  it("every non-null logo in the map exists, matches its viewBox aspect, is in logoUrls, and has provenance", () => {
    for (const p of PUBLISHERS.filter((e) => e.logo)) {
      const file = path.join(ASSETS, p.logo!.file);
      expect(fs.existsSync(file)).toBe(true);
      const [, , w, h] = /viewBox="([^"]+)"/.exec(fs.readFileSync(file, "utf8"))![1].split(/\s+/).map(Number);
      expect(p.logo!.aspect).toBeCloseTo(w / h, 2);
      expect(p.logo!.file).toBe(`${p.id}.svg`);
      expect(publisherLogoUrls[p.id]).toBeTruthy();
      expect(p.source?.url).toMatch(/^https:\/\//);
      expect(p.source?.licence).toBeTruthy();
    }
  });

  it("records source URL, licence and fetch date for every logo, and counts 30 logos", () => {
    const withLogo = PUBLISHERS.filter((p) => p.logo);
    expect(withLogo).toHaveLength(30);
    for (const p of withLogo) expect(p.source?.fetched).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("every file on disk is referenced by the map, and every logo-less entry says why", () => {
    const mapped = new Set(PUBLISHERS.flatMap((p) => (p.logo ? [p.logo.file] : [])));
    for (const f of files) expect(mapped.has(f)).toBe(true);
    for (const p of PUBLISHERS.filter((e) => !e.logo)) expect(p.missingReason).toBeTruthy();
  });
});

describe("PublisherLogo minSize (a logo too small to read renders as its name)", () => {
  it("renders the name below the minimum size and the mark at or above it", () => {
    const { rerender } = render(<PublisherLogo name="Mad Cave Studios" size="md" />);
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByText("Mad Cave Studios")).toBeInTheDocument();
    rerender(<PublisherLogo name="Mad Cave Studios" size="lg" />);
    expect(screen.getByRole("img", { name: "Mad Cave Studios" })).toBeInTheDocument();
    rerender(<PublisherLogo name="Top Cow" size="sm" />);
    expect(screen.queryByRole("img")).toBeNull();
    rerender(<PublisherLogo name="Top Cow" size="md" />);
    expect(screen.getByRole("img", { name: "Top Cow" })).toBeInTheDocument();
  });

  it("draws a narrow mark at its minimum height at every size instead of falling back to its name", () => {
    const { rerender } = render(<PublisherLogo name="Image Comics" size="sm" />);
    expect(screen.getByRole("img", { name: "Image Comics" })).toHaveStyle({ height: "32px", width: "15px" });
    rerender(<PublisherLogo name="Image Comics" size="lg" />);
    expect(screen.getByRole("img", { name: "Image Comics" })).toHaveStyle({ height: "32px" });
    expect(resolvePublisher("Image")?.logo?.minHeight).toBe(32);
  });

  it("renders nothing for a decorative logo below its minimum size", () => {
    const { container } = render(<PublisherLogo name="Mad Cave Studios" size="sm" decorative />);
    expect(container.firstChild).toBeNull();
  });

  it("leaves marks that read at 16px unflagged", () => {
    for (const id of ["dc", "marvel", "idw", "viz"]) expect(resolvePublisher(id)?.logo?.minSize).toBeUndefined();
  });
});

describe("PublisherLogo text fallback", () => {
  it("inherits font and wraps instead of truncating", () => {
    render(<PublisherLogo name="Unknown Publisher Of Very Long Name" size="sm" />);
    const el = screen.getByText("Unknown Publisher Of Very Long Name");
    expect(el.className).not.toMatch(/truncate|max-w-|text-sm|font-semibold/);
    expect(el.className).toMatch(/break-words/);
  });
});
