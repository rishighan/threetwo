import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ArrayFieldRow, CreditsFieldRow } from "../ReconcilerFieldRows";

const cfg = { label: "Genres", comicInfoKey: "Genre" } as any;

describe("reconciler checkbox rows", () => {
  it("array items are checkboxes named by value and source; clicking toggles via onToggle", async () => {
    const onToggle = jest.fn();
    render(
      <div>
        <ArrayFieldRow
          fieldKey="genres"
          fieldConfig={cfg}
          items={[{ itemKey: "a", displayValue: "Action", source: "comicvine", selected: true } as any]}
          onToggle={onToggle}
        />
      </div>,
    );
    const box = screen.getByRole("checkbox", { name: /Action/ });
    expect(box).toBeChecked();
    await userEvent.click(box);
    expect(onToggle).toHaveBeenCalledWith("genres", "a", false);
    box.focus();
    await userEvent.keyboard(" ");
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it("credit items show name and role in the label", async () => {
    const onToggle = jest.fn();
    render(
      <div>
        <CreditsFieldRow
          fieldKey="credits"
          fieldConfig={cfg}
          items={[{ itemKey: "s", name: "Stan Lee", role: "Writer", source: "metron", selected: false }]}
          onToggle={onToggle}
        />
      </div>,
    );
    const box = screen.getByRole("checkbox", { name: /Stan Lee.*Writer/ });
    expect(box).not.toBeChecked();
    await userEvent.click(screen.getByText("Writer"));
    expect(onToggle).toHaveBeenCalledWith("credits", "s", true);
  });
});
