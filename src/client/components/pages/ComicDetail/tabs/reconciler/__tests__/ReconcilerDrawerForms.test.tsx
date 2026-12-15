import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { ReconcilerFooter } from "../ReconcilerFooter";
import { ReconcilerBody } from "../ReconcilerBody";
import { ScalarFieldRow } from "../ReconcilerFieldRows";

const cfg = { label: "Title", comicInfoKey: "Title", renderAs: "scalar" } as any;

describe("reconciler header uses the approved components", () => {
  const setup = (over: Record<string, unknown> = {}) => {
    const props = {
      unresolvedCount: 3,
      filter: "all" as const,
      onFilterChange: jest.fn(),
      onReset: jest.fn(),
      onClose: jest.fn(),
      activeSources: ["comicvine", "metron"] as any,
      gridCols: "180px repeat(2, minmax(0, 1fr))",
      onSetBaseSource: jest.fn(),
      ...over,
    };
    render(<ReconcilerHeader {...props} />);
    return props;
  };

  it("has a SectionHeading title and a radio group of ChoiceChips for the filter", async () => {
    const p = setup();
    expect(screen.getByRole("heading", { name: "Reconcile Metadata" })).toBeInTheDocument();
    const group = screen.getByRole("group", { name: "Show fields" });
    const radios = within(group).getAllByRole("radio");
    expect(radios.map((r) => (r as HTMLInputElement).value)).toEqual(["all", "conflicts", "unresolved"]);
    expect(within(group).getByRole("radio", { name: /all/i })).toBeChecked();
    expect(within(group).getByRole("radio", { name: /unresolved/i })).toHaveAccessibleName(/3/);
    await userEvent.click(within(group).getByRole("radio", { name: /conflicts/i }));
    expect(p.onFilterChange).toHaveBeenCalledWith("conflicts");
  });

  it("keeps reset, close and per-source Use all", async () => {
    const p = setup();
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    const useAll = screen.getAllByRole("button", { name: /Use all/ });
    await userEvent.click(useAll[1]);
    expect(p.onReset).toHaveBeenCalled();
    expect(p.onClose).toHaveBeenCalled();
    expect(p.onSetBaseSource).toHaveBeenCalledWith("metron");
  });

  it("has no raw hex colours or blue/purple/orange/teal source tints", () => {
    setup();
    expect(document.body.innerHTML).not.toMatch(/bg-\[#|purple|orange|teal/);
  });
});

describe("reconciler footer button row", () => {
  it("puts the primary Save first, Cancel second, and shows status as a Pill; Save is disabled until resolved", async () => {
    const onSave = jest.fn();
    const onCancel = jest.fn();
    const record = { title: "x" } as any;
    const { rerender } = render(<ReconcilerFooter unresolvedCount={2} canonicalRecord={record} onCancel={onCancel} onSave={onSave} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Save Canonical Record", "Cancel"]);
    expect(buttons[0]).toBeDisabled();
    expect(screen.getByText("2 fields still need a value").parentElement!.className).toContain("rounded-full");
    await userEvent.click(buttons[1]);
    expect(onCancel).toHaveBeenCalled();
    rerender(<ReconcilerFooter unresolvedCount={0} canonicalRecord={record} onCancel={onCancel} onSave={onSave} />);
    expect(screen.getByText("All conflicts resolved")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Save Canonical Record" }));
    expect(onSave).toHaveBeenCalledWith(record);
  });
});

describe("reconciler rows", () => {
  it("scalar cells are pressable buttons that report selection and call onSelect", async () => {
    const onSelect = jest.fn();
    render(
      <div>
        <ScalarFieldRow
          fieldKey="title"
          fieldConfig={cfg}
          candidates={[
            { source: "comicvine", value: "A" },
            { source: "metron", value: "B" },
          ]}
          selectedSource="comicvine"
          activeSources={["comicvine", "metron"] as any}
          isUnresolved
          onSelect={onSelect}
        />
      </div>,
    );
    expect(screen.getByRole("button", { name: "A" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "B" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "B" }).className).toContain("focus-visible:ring-2");
    expect(screen.getByText("conflict")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "B" }));
    expect(onSelect).toHaveBeenCalledWith("title", "metron");
  });

  it("body rows are labelled groups and group headings are SectionHeadings", () => {
    const state: any = {
      title: {
        kind: "scalar",
        candidates: [
          { source: "comicvine", value: "A" },
          { source: "metron", value: "B" },
        ],
        selectedSource: null,
        userValue: undefined,
      },
    };
    render(
      <ReconcilerBody
        state={state}
        filter="all"
        activeSources={["comicvine", "metron"] as any}
        gridCols="180px repeat(2, minmax(0, 1fr))"
        onSelectScalar={jest.fn()}
        onToggleItem={jest.fn()}
      />,
    );
    expect(screen.getByRole("group", { name: "Title" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 3 }).length).toBeGreaterThan(0);
    expect(screen.getByText("conflict")).toBeInTheDocument();
  });
});
