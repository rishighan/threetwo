/** The approved EmptyState: title, optional message, icon and action; the proposal is gone. */
import React from "react";
import { render, screen } from "@testing-library/react";
import { EmptyState } from "../../primitives";

describe("EmptyState", () => {
  it("title only renders just the title", () => {
    const { container } = render(<EmptyState title="No matches found" />);
    expect(screen.getByText("No matches found")).toBeTruthy();
    expect(container.querySelector("i")).toBeNull();
  });

  it("renders message, a decorative icon and the action", () => {
    const { container } = render(
      <EmptyState title="No downloads yet" message="Search a hub." icon="icon-[solar--download-minimalistic-bold-duotone]" action={<button>Search</button>} />,
    );
    expect(screen.getByText("Search a hub.")).toBeTruthy();
    expect(container.querySelector("i")?.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByRole("button", { name: "Search" })).toBeTruthy();
  });

  it("the proposal is gone: EmptyState lives only in ui/primitives", () => {
    const fs = require("fs");
    const path = require("path");
    expect(fs.existsSync(path.resolve(__dirname, "../proposed/EmptyState.tsx"))).toBe(false);
    expect(fs.existsSync(path.resolve(__dirname, "../stories/EmptyState.proposed.stories.tsx"))).toBe(false);
  });
});
