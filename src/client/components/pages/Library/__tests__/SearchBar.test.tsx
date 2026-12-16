import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SearchBar } from "../components/SearchBar";

describe("Library SearchBar", () => {
  it("has an accessible name, a bounded width and submits", async () => {
    const handler = jest.fn();
    const { container } = render(<SearchBar searchHandler={handler} />);
    const input = screen.getByLabelText("Search library");
    fireEvent.change(input, { target: { value: "Hulk" } });
    expect(container.querySelector(".max-w-md")).toBeTruthy();
    expect(container.innerHTML).not.toContain("w-[28rem]");
    expect(screen.getByRole("button", { name: "Search" })).toHaveAttribute("type", "submit");
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(handler).toHaveBeenCalled());
    expect(handler.mock.calls[0][0]).toEqual({ search: "Hulk" });
  });

  it("uses the approved Input text size (no text-base override)", () => {
    render(<SearchBar searchHandler={jest.fn()} />);
    const cls = screen.getByLabelText("Search library").className;
    expect(cls).toContain("text-sm");
    expect(cls).not.toMatch(/text-base/);
  });
});
