import React from "react";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Menu } from "../Menu";
import { actionOptions } from "../actionMenuConfig";

const options = actionOptions;

const renderMenu = (handle = jest.fn()) => ({
  handle,
  ...render(<Menu configuration={{ filteredActionOptions: options, handleActionSelection: handle }} />),
});

describe("action Menu (approved react-select styling)", () => {
  it("is named, opens, and selects an action", async () => {
    const { handle, container } = renderMenu();
    const combo = screen.getByRole("combobox", { name: "Actions" });
    await userEvent.click(combo);
    await userEvent.click(await screen.findByText("Edit Metadata"));
    expect(handle).toHaveBeenCalledTimes(1);
    expect(handle.mock.calls[0][0].value).toBe("edit-metdata");
    // Styled through approved classNames (unstyled), not the legacy inline grey styles.
    expect(container.innerHTML).toContain("rounded-lg");
    expect(container.innerHTML).not.toContain("rgb(156, 163, 175)");
  });

  it("is keyboard operable: arrow down opens, Enter picks the focused action", async () => {
    const { handle } = renderMenu();
    act(() => screen.getByRole("combobox", { name: "Actions" }).focus());
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(handle).toHaveBeenCalledTimes(1);
    expect(handle.mock.calls[0][0].value).toBe("match-on-metron");
  });

  it("is the approved Select size: 38px text-sm trigger, w-64, 20px glyph, compact option rows, menu at least the trigger's width", async () => {
    const { container } = renderMenu();
    const control = container.querySelector<HTMLElement>('[class*="min-h-[2.375rem]"]')!;
    expect(control.className).toContain("text-sm");
    expect(container.firstElementChild!.className).toContain("w-64");
    // the placeholder glyph is the 20px md size, not the old 24px lg
    expect(control.querySelector("i")!.className).toContain("h-5 w-5");
    expect(container.innerHTML).not.toMatch(/h-6 w-6/);
    await userEvent.click(screen.getByRole("combobox", { name: "Actions" }));
    const listbox = await screen.findByRole("listbox");
    const menu = listbox.parentElement!;
    expect(menu.className).toContain("min-w-full");
    // react-select scrolls the list past maxMenuHeight (288px, set in Menu.tsx; emotion CSS, not inspectable in jsdom)
    const rows = within(listbox).getAllByRole("option");
    expect(rows).toHaveLength(5);
    for (const r of rows) {
      expect(r.className).toContain("py-1.5");
      expect(r.className).toContain("text-sm");
      expect(r.className).not.toContain("py-2");
    }
  });

  it("source actions show the source logo (SourceMark, named) beside the visible text; the others a glyph", async () => {
    renderMenu();
    await userEvent.click(screen.getByRole("combobox", { name: "Actions" }));
    const listbox = await screen.findByRole("listbox");
    const row = (text: string) => within(listbox).getByText(text).closest('[role="option"]') as HTMLElement;
    for (const [text, source, name] of [
      ["Match on ComicVine", "comicvine", "ComicVine"],
      ["Match on Metron", "metron", "Metron"],
      ["Match on GCD", "gcd", "Grand Comics Database"],
    ] as const) {
      const mark = within(row(text)).getByRole("img", { name });
      expect(mark).toHaveAttribute("data-source-mark", source);
      expect(mark).toHaveAttribute("data-mark-size", "sm");
      expect(row(text)).toHaveTextContent(text);
    }
    expect(within(row("Edit Metadata")).queryByRole("img")).toBeNull();
    expect(row("Edit Metadata").querySelector("i")!.className).toContain("pen-2-bold-duotone");
    expect(row("Delete Comic").querySelector("i")!.className).toContain("trash-bin-trash-bold-duotone");
  });

  it("the chosen action shows in the trigger with the same mark", async () => {
    const { container } = renderMenu();
    await userEvent.click(screen.getByRole("combobox", { name: "Actions" }));
    await userEvent.click(await screen.findByText("Match on GCD"));
    expect(container.querySelector('[data-source-mark="gcd"]')).not.toBeNull();
    expect(container).toHaveTextContent("Match on GCD");
  });
});
