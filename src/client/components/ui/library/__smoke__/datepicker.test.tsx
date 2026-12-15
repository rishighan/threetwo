/** Behaviour of the proposed DatePickerField: text re-sync, Escape / outside click, focus management, aria wiring. */
import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { DatePickerField } from "../proposed/DatePickerField";

describe("DatePickerField (proposed)", () => {
  it("re-syncs the typed text when value changes from outside", () => {
    const { rerender } = render(<DatePickerField value={new Date(2024, 0, 5)} onChange={() => {}} />);
    expect(screen.getByPlaceholderText("yyyy-MM-dd")).toHaveValue("2024-01-05");
    rerender(<DatePickerField value={new Date(2025, 5, 9)} onChange={() => {}} />);
    expect(screen.getByPlaceholderText("yyyy-MM-dd")).toHaveValue("2025-06-09");
    rerender(<DatePickerField value={undefined} onChange={() => {}} />);
    expect(screen.getByPlaceholderText("yyyy-MM-dd")).toHaveValue("");
  });

  it("wires aria-expanded/aria-controls, focuses the calendar on open, and closes on Escape returning focus", () => {
    render(<DatePickerField onChange={() => {}} />);
    const btn = screen.getByRole("button", { name: "Pick a date" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", { name: "Calendar" });
    expect(btn.getAttribute("aria-controls")).toBe(dialog.id);
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document.activeElement as Element, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(btn);
  });

  it("closes on an outside click", () => {
    render(<DatePickerField onChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pick a date" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    act(() => {
      fireEvent.mouseDown(document.body);
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
