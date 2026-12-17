import React from "react";
import { render, screen } from "@testing-library/react";
import { WantDetails, wantFacts, type WantComic } from "../components/WantDetails";
import { adaptGraphQLComicToLegacy } from "../../../../graphql/adapters/comicAdapter";

jest.mock("../../../../constants/endpoints", () => ({
  LIBRARY_SERVICE_BASE_URI: "http://core/api/library",
  LIBRARY_SERVICE_HOST: "http://core",
  SEARCH_SERVICE_BASE_URI: "http://core/api/search",
}));

/** Shaped like a real want: canonical title and number, the source record, no file, inferred number 0. */
const joker: WantComic & Record<string, unknown> = {
  wanted: { source: "comicvine", volume: { id: 160294, name: "Absolute Batman" }, issue: { id: 1147554, issueNumber: "15", coverDate: "2026-02-01" } },
  canonicalMetadata: { title: { value: "The Joker" }, issueNumber: { value: "15" }, coverDate: { value: "2026-02-01" } },
  sourcedMetadata: { comicvine: { name: "The Joker", volume: { name: "Absolute Batman" } } },
  inferredMetadata: { issue: { number: 0 } },
};

describe("wantFacts", () => {
  it("reads canonical metadata, then the want and its source record", () => {
    expect(wantFacts(joker)).toEqual({
      title: "The Joker", issueNumber: "15", series: "Absolute Batman", publisher: undefined, coverDate: "2026-02-01",
    });
  });
  it("falls back to the want's title without canonical metadata", () => {
    expect(wantFacts({ wanted: joker.wanted }).title).toBe("Absolute Batman #15");
  });
});

describe("WantDetails", () => {
  it("shows what we know, the want state and that no file is imported", () => {
    render(<WantDetails comic={joker} />);
    expect(screen.getByRole("heading", { name: "The Joker" })).toBeInTheDocument();
    expect(screen.getByText("15")).toBeInTheDocument();
    expect(screen.queryByText("0")).not.toBeInTheDocument();
    expect(screen.getByText("Absolute Batman")).toBeInTheDocument();
    expect(screen.getByText("2026-02-01")).toBeInTheDocument();
    expect(screen.getByText("Waiting")).toBeInTheDocument();
    expect(screen.getByText("No file imported yet")).toBeInTheDocument();
  });
});

describe("adaptGraphQLComicToLegacy for a want", () => {
  it("has no rawFileDetails (GraphQL sends an all-null object) and keeps the want", () => {
    const allNull = { name: null, filePath: null, cover: { filePath: null } };
    const out = adaptGraphQLComicToLegacy({ id: "w1", rawFileDetails: allNull, wanted: joker.wanted } as any);
    expect(out.rawFileDetails).toBeUndefined();
    expect(out.wanted).toEqual(joker.wanted);
  });
});
