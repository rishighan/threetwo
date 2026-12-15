/** Publisher logos at the sites that show a publisher name (known logo, plain-name fallback, accessible name). */
import React from "react";
import { render, screen } from "@testing-library/react";
import { PublisherLogo } from "../../../../ui/primitives";
import { ComicInfoXML } from "../ComicInfoXML";
import { LibraryStatistics } from "../../../Dashboard/components/LibraryStatistics";

jest.mock("../../../../ui/layout/Header", () => ({ __esModule: true, default: () => null }));

describe("ComicInfoXML publisher", () => {
  it("shows the logo alone for a known publisher, name as accessible name", () => {
    const { container } = render(<ComicInfoXML json={{ series: ["Saga"], publisher: ["IDW Publishing"] }} />);
    expect(screen.getByRole("img", { name: "IDW Publishing" })).toBeTruthy();
    expect(screen.queryByText("IDW Publishing")).toBeNull();
    expect(container.querySelector('[data-publisher="idw"]')).toBeTruthy();
  });
  it("shows the plain name only for an unknown publisher", () => {
    const { container } = render(<ComicInfoXML json={{ series: ["X"], publisher: ["Acme Funnies"] }} />);
    expect(screen.getAllByText(/Acme Funnies/)).toHaveLength(1);
    expect(container.querySelector("[data-publisher]")).toBeNull();
  });
});

describe("LibraryStatistics top publisher", () => {
  const stats = (id: string): any => ({
    totalDocuments: 3,
    comicDirectorySize: { totalSizeInGB: 1 },
    statistics: [{ issues: [], issuesWithComicInfoXML: [], fileTypes: [], publisherWithMostComicsInLibrary: [{ id, count: 3 }] }],
  });
  it("shows the logo alone", () => {
    const { container } = render(<LibraryStatistics stats={stats("DC Comics")} />);
    expect(screen.getByRole("img", { name: "DC Comics" })).toBeTruthy();
    expect(screen.queryByText("DC Comics")).toBeNull();
    expect(container.querySelector('[data-publisher="dc"]')).toBeTruthy();
  });
  it("falls back to the name only", () => {
    const { container } = render(<LibraryStatistics stats={stats("Acme Funnies")} />);
    expect(screen.getAllByText("Acme Funnies")).toHaveLength(1);
    expect(container.querySelector('[data-publisher="dc"]')).toBeNull();
  });
});

describe("PublisherLogo in a badge slot (logo only)", () => {
  it("exposes the publisher name as accessible name and tooltip", () => {
    render(<PublisherLogo name="DC Comics" size="sm" />);
    const el = screen.getByRole("img", { name: "DC Comics" });
    expect(el.getAttribute("title")).toBe("DC Comics");
    expect(el.className).toContain("max-w-24");
  });
  it("renders the plain name for an unknown publisher", () => {
    render(<PublisherLogo name="Unknown Publisher" size="sm" />);
    expect(screen.getByText("Unknown Publisher").getAttribute("title")).toBe("Unknown Publisher");
  });
});
