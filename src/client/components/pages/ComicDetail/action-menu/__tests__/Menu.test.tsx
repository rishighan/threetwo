import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Menu } from "../Menu";

const options = [
  { value: "a", label: <span>Match on ComicVine</span> },
  { value: "b", label: <span>Edit Metadata</span> },
];

describe("action Menu (approved react-select styling)", () => {
  it("is named, opens, and selects an action", async () => {
    const handle = jest.fn();
    const { container } = render(<Menu configuration={{ filteredActionOptions: options, handleActionSelection: handle }} />);
    const combo = screen.getByRole("combobox", { name: "Actions" });
    await userEvent.click(combo);
    await userEvent.click(await screen.findByText("Edit Metadata"));
    expect(handle).toHaveBeenCalledTimes(1);
    expect(handle.mock.calls[0][0].value).toBe("b");
    // Styled through approved classNames (unstyled), not the legacy inline grey styles.
    expect(container.innerHTML).toContain("rounded-lg");
    expect(container.innerHTML).not.toContain("rgb(156, 163, 175)");
  });
});
