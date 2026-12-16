import React from "react";
import { render, screen, within } from "@testing-library/react";
import { ReconcilerBody } from "../ReconcilerBody";
import { isPublisherValue, publisherCollisions } from "../reconciler.utils";

const scalar = (values: Array<[string, string]>, selectedSource: string | null = null) => ({
  kind: "scalar",
  candidates: values.map(([source, value]) => ({ source, value })),
  selectedSource,
  userValue: undefined,
});

const state: any = {
  publisher: scalar([["metron", "IDW Publishing"], ["gcd", "IDW"], ["comicvine", "DC Comics"]], "gcd"),
  imprint: scalar([["metron", "Vertigo"], ["gcd", "Black Label Unknown"]], "metron"),
  series: scalar([["comicvine", "Batman"], ["metron", "Batman"]], "comicvine"),
};
const sources = ["comicvine", "metron", "gcd"] as any;
const renderBody = (view: "side-by-side" | "merged") =>
  render(<ReconcilerBody state={state} filter="all" view={view} activeSources={sources} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />);

describe("publisher values", () => {
  it("only publisher, and a publisher-valued imprint, count as publisher values", () => {
    expect(isPublisherValue("publisher", "Acme Funnies")).toBe(true);
    expect(isPublisherValue("imprint", "Vertigo")).toBe(true);
    expect(isPublisherValue("imprint", "Black Label Unknown")).toBe(false);
    expect(isPublisherValue("series", "DC Comics")).toBe(false);
  });

  it("two spellings that resolve to one publisher are flagged; different publishers are not", () => {
    expect([...publisherCollisions(["IDW Publishing", "IDW", "DC Comics"])].sort()).toEqual(["IDW", "IDW Publishing"]);
    expect(publisherCollisions(["DC Comics", "DC Comics"]).size).toBe(0);
  });

  it.each(["side-by-side", "merged"] as const)("%s: cells render the logo, keep the raw value in the button's name, and write the raw text only for colliding spellings", (view) => {
    const { container } = renderBody(view);
    const row = container.querySelector('[data-field="publisher"]') as HTMLElement;
    expect(row.querySelectorAll("[data-publisher-value]").length).toBeGreaterThanOrEqual(3);
    const idwFull = within(row).getByRole("button", { name: /IDW Publishing/ });
    const idw = within(row).getByRole("button", { name: /^(Grand Comics Database|GCD).*: IDW$|IDW$/ });
    expect(idwFull).toHaveAttribute("aria-pressed", "false");
    expect(idw).toHaveAttribute("aria-pressed", "true");
    expect(idwFull.querySelector("[data-publisher-value]")).toHaveAttribute("title", "IDW Publishing");
    expect(idwFull.querySelector("[data-publisher]")).not.toBeNull();
    // raw text lines: IDW Publishing + IDW, not DC Comics
    const raws = Array.from(row.querySelectorAll('[data-testid="publisher-raw"]')).map((n) => n.textContent);
    expect(Array.from(new Set(raws)).sort()).toEqual(["IDW", "IDW Publishing"]);
  });

  it("a non-publisher imprint stays plain text; a publisher-valued imprint gets a logo", () => {
    const { container } = renderBody("side-by-side");
    const imprint = container.querySelector('[data-field="imprint"]') as HTMLElement;
    expect(imprint.querySelectorAll("[data-publisher-value]").length).toBe(1);
    expect(within(imprint).getByText("Black Label Unknown")).toBeInTheDocument();
    expect(container.querySelector('[data-field="series"] [data-publisher-value]')).toBeNull();
  });

  it("the merged 'value to be saved' is a logo with the raw value as its name", () => {
    const { container } = renderBody("merged");
    const row = container.querySelector('[data-field="publisher"]') as HTMLElement;
    const chosen = row.querySelector('[data-testid="reconciler-chosen-source"]')!.parentElement as HTMLElement;
    expect(chosen.querySelector("[data-publisher-value]")).toHaveAttribute("title", "IDW");
    expect(chosen.querySelector(".sr-only")!.textContent).toBe("IDW");
  });
});
