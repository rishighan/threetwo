import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import DatePickerDialog from "./DatePicker";

describe("DatePickerDialog (Dashboard pull list date picker)", () => {
  it("opens a popover with the same surface and calendar styling as DatePickerField, and picks a date", () => {
    const setter = jest.fn();
    render(<DatePickerDialog setter={setter} />);
    expect(screen.getByRole("button", { name: "Pick a date" }).className).toContain("bg-green-200");
    fireEvent.click(screen.getByRole("button", { name: "Pick a date" }));
    const dialog = screen.getByRole("dialog");
    for (const c of ["rounded-lg", "bg-white", "dark:bg-slate-800", "shadow-lg", "p-3", "font-sans"]) expect(dialog.className).toContain(c);
    expect(dialog.className).not.toMatch(/bg-slate-[45]00/);
    expect(dialog.querySelector('[role="status"]')!.className).toContain("font-semibold");
    expect(screen.getByRole("button", { name: "Go to the Next Month" })).toBeInTheDocument();
    fireEvent.click(dialog.querySelectorAll<HTMLElement>("td > button")[10]);
    expect(setter).toHaveBeenCalledWith(expect.stringMatching(/^\d{4}\/\d{2}\/\d{2}$/));
  });
});
