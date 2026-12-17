/** State matrix for the approved SearchResultCard. */
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { SearchResultCard, SearchResultCardProps } from "../../primitives";

const base: SearchResultCardProps = { kind: "issue", title: "Batman", issueNumber: "12", year: 2012, publisher: "DC Comics", sources: ["comicvine"], image: "x.jpg" };

describe("SearchResultCard", () => {
  it("shows the facts, logos by aria-label and a Mark wanted button", () => {
    const onMarkWanted = jest.fn();
    render(<SearchResultCard {...base} onMarkWanted={onMarkWanted} />);
    expect(screen.getByRole("heading", { name: "Batman" })).toBeTruthy();
    expect(screen.getByText("#12 · 2012")).toBeTruthy();
    expect(screen.getByLabelText("ComicVine")).toBeTruthy();
    expect(screen.getByText("Issue")).toBeTruthy();
    expect(screen.queryByText("Possible match")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Mark wanted" }));
    expect(onMarkWanted).toHaveBeenCalledTimes(1);
  });

  it("series explains it covers all issues; issue does not", () => {
    const { rerender } = render(<SearchResultCard {...base} kind="series" />);
    expect(screen.getByText("All issues, including new ones")).toBeTruthy();
    rerender(<SearchResultCard {...base} />);
    expect(screen.queryByText("All issues, including new ones")).toBeNull();
  });

  it("owned reads In library and nothing is clickable", () => {
    render(<SearchResultCard {...base} owned wanted />);
    expect(screen.getByText("In library")).toBeTruthy();
    expect(screen.queryByText("Wanted")).toBeNull();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("wanted reads Wanted with a quiet remove", () => {
    const onUnmarkWanted = jest.fn();
    render(<SearchResultCard {...base} wanted onUnmarkWanted={onUnmarkWanted} />);
    expect(screen.getByText("Wanted")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Mark wanted" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Remove from wanted" }));
    expect(onUnmarkWanted).toHaveBeenCalledTimes(1);
  });

  it("wanted without onUnmarkWanted has no action", () => {
    render(<SearchResultCard {...base} wanted />);
    expect(screen.getByText("Wanted")).toBeTruthy();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("shows Possible match only for a non-empty list", () => {
    const { rerender } = render(<SearchResultCard {...base} possibleMatch={[]} />);
    expect(screen.queryByText("Possible match")).toBeNull();
    rerender(<SearchResultCard {...base} possibleMatch={["metron:1"]} />);
    expect(screen.getByText("Possible match")).toBeTruthy();
  });

  it("marking disables the button and marks it busy (spinner is decorative inside it)", () => {
    render(<SearchResultCard {...base} marking />);
    const b = screen.getByRole("button", { name: /Mark wanted/ });
    expect((b as HTMLButtonElement).disabled).toBe(true);
    expect(b.getAttribute("aria-busy")).toBe("true");
  });

  it("merged hit shows both source logos; no cover shows the placeholder", () => {
    render(<SearchResultCard {...base} image={null} sources={["comicvine", "metron"]} />);
    expect(screen.getByLabelText("ComicVine")).toBeTruthy();
    expect(screen.getByLabelText("Metron")).toBeTruthy();
    expect(screen.getByLabelText("No cover")).toBeTruthy();
  });

  it("loading renders a busy skeleton with no actions", () => {
    render(<SearchResultCard {...base} loading />);
    expect(screen.getByLabelText("Loading result").getAttribute("aria-busy")).toBe("true");
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("the proposal is gone: SearchResultCard lives only in ui/primitives", () => {
    const fs = require("fs");
    const path = require("path");
    expect(fs.existsSync(path.resolve(__dirname, "../proposed/SearchResultCard.tsx"))).toBe(false);
  });
});
