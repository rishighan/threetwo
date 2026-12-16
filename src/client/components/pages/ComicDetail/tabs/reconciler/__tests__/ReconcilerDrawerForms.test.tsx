import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReconcilerHeader } from "../ReconcilerHeader";
import { ReconcilerFooter } from "../ReconcilerFooter";
import { ReconcilerBody } from "../ReconcilerBody";
import { ScalarFieldRow } from "../ReconcilerFieldRows";
import { comicIdentity, summarize, summaryLine } from "../reconciler.utils";

const cfg = { label: "Title", comicInfoKey: "Title", renderAs: "scalar" } as any;

const scalar = (values: Array<[string, string]>, selectedSource: string | null = null) => ({
  kind: "scalar",
  candidates: values.map(([source, value]) => ({ source, value })),
  selectedSource,
  userValue: undefined,
});

describe("reconciler title zone", () => {
  const setup = (over: Record<string, unknown> = {}) => {
    const props = {
      identity: "Batman #12",
      summary: { differ: 4, conflicts: 3, selected: 20 },
      filter: "all" as const,
      onFilterChange: jest.fn(),
      onReset: jest.fn(),
      onClose: jest.fn(),
      activeSources: ["comicvine", "metron"] as any,
      onSetBaseSource: jest.fn(),
      ...over,
    };
    render(<ReconcilerHeader {...props} />);
    return props;
  };

  it("names the comic as the heading, then one status line", () => {
    setup();
    expect(screen.getByRole("heading", { level: 2, name: "Batman #12" })).toBeInTheDocument();
    expect(screen.getByText("4 fields differ · 3 conflicts · 20 selected")).toBeInTheDocument();
  });

  it("has one quiet radio group for the filter: All / Conflicts / Changed", async () => {
    const p = setup();
    const group = screen.getByRole("group", { name: "Show fields" });
    const radios = within(group).getAllByRole("radio");
    expect(radios.map((r) => (r as HTMLInputElement).value)).toEqual(["all", "conflicts", "changed"]);
    expect(within(group).getByRole("radio", { name: "All" })).toBeChecked();
    expect(within(group).getByRole("radio", { name: "Conflicts 3" })).toBeInTheDocument();
    await userEvent.click(within(group).getByRole("radio", { name: "Changed" }));
    expect(p.onFilterChange).toHaveBeenCalledWith("changed");
    // keyboard: arrow keys move within the radio group
    within(group).getByRole("radio", { name: "All" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(p.onFilterChange).toHaveBeenLastCalledWith("conflicts");
  });

  it("keeps reset, close and per-source Use all", async () => {
    const p = setup();
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    const useAll = within(screen.getByRole("group", { name: "Use all values from one source" })).getAllByRole("button");
    expect(useAll.map((b) => b.getAttribute("aria-label"))).toEqual(["Use all from ComicVine", "Use all from Metron"]);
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

describe("summary helpers", () => {
  it("builds the status line with singulars and plurals", () => {
    expect(summaryLine({ differ: 1, conflicts: 1, selected: 1 })).toBe("1 field differs · 1 conflict · 1 selected");
    expect(summaryLine({ differ: 0, conflicts: 0, selected: 7 })).toBe("0 fields differ · 0 conflicts · 7 selected");
  });

  it("counts fields that differ, conflicts and selected fields", () => {
    const state: any = {
      title: scalar([["comicvine", "A"], ["metron", "B"]]),
      series: scalar([["comicvine", "X"], ["metron", "X"]], "comicvine"),
      genres: { kind: "array", items: [{ itemKey: "a", source: "comicvine", selected: true }, { itemKey: "b", source: "metron", selected: true }] },
    };
    expect(summarize(state, 1, { series: { value: "X", source: "comicvine" }, genres: { value: [], source: "comicvine" } } as any)).toEqual({
      differ: 2,
      conflicts: 1,
      selected: 2,
    });
  });

  it("names the comic from the record", () => {
    expect(comicIdentity({ series: { value: "Batman", source: "comicvine" }, issueNumber: { value: "12", source: "metron" } } as any)).toBe("Batman #12");
    expect(comicIdentity({ title: { value: "One-shot", source: "comicvine" } } as any)).toBe("One-shot");
    expect(comicIdentity({} as any)).toBe("Untitled comic");
  });
});

describe("reconciler pinned action bar", () => {
  it("puts the primary Save first, Cancel second, then a quiet status; Save is disabled until resolved", async () => {
    const onSave = jest.fn();
    const onCancel = jest.fn();
    const record = { title: "x" } as any;
    const { container, rerender } = render(
      <ReconcilerFooter unresolvedCount={2} canonicalRecord={record} onCancel={onCancel} onSave={onSave} />,
    );
    expect((container.firstChild as HTMLElement).className).toContain("sticky");
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Save Canonical Record", "Cancel"]);
    expect(buttons[0]).toBeDisabled();
    expect(screen.getByText("Resolve 2 conflicts to save")).toBeInTheDocument();
    await userEvent.click(buttons[1]);
    expect(onCancel).toHaveBeenCalled();
    rerender(<ReconcilerFooter unresolvedCount={0} canonicalRecord={record} onCancel={onCancel} onSave={onSave} />);
    expect(screen.getByText("Ready to save")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Save Canonical Record" }));
    expect(onSave).toHaveBeenCalledWith(record);
  });
});

describe("reconciler rows", () => {
  it("states the chosen value, then quiet alternates that are pressable buttons named by source", async () => {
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
          isUnresolved={false}
          onSelect={onSelect}
        />
      </div>,
    );
    expect(screen.getByTestId("reconciler-chosen-source")).toHaveTextContent("from ComicVine");
    const a = screen.getByRole("button", { name: "ComicVine: A" });
    const b = screen.getByRole("button", { name: "Metron: B" });
    expect(a).toHaveAttribute("aria-pressed", "true");
    expect(b).toHaveAttribute("aria-pressed", "false");
    expect(b.className).toContain("focus-visible:ring-2");
    expect(screen.queryByText("Conflict")).not.toBeInTheDocument();
    b.focus();
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledWith("title", "metron");
  });

  it("an unresolved field shows one Conflict badge and asks for a value", () => {
    render(
      <div>
        <ScalarFieldRow
          fieldKey="title"
          fieldConfig={cfg}
          candidates={[
            { source: "comicvine", value: "A" },
            { source: "metron", value: "B" },
          ]}
          selectedSource={null}
          activeSources={["comicvine", "metron"] as any}
          isUnresolved
          onSelect={jest.fn()}
        />
      </div>,
    );
    expect(screen.getAllByText("Conflict")).toHaveLength(1);
    expect(screen.getByText("Choose a value")).toBeInTheDocument();
  });

  it("a single-source field shows its value without alternates", () => {
    render(
      <div>
        <ScalarFieldRow
          fieldKey="title"
          fieldConfig={cfg}
          candidates={[{ source: "comicvine", value: "Only" }]}
          selectedSource="comicvine"
          activeSources={["comicvine", "metron"] as any}
          isUnresolved={false}
          onSelect={jest.fn()}
        />
      </div>,
    );
    expect(screen.getByText("Only")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("reconciler body hierarchy", () => {
  const state: any = {
    // Identity: series agrees, volume single source, issueNumber conflicts, title differs but resolved
    series: scalar([["comicvine", "Batman"], ["metron", "Batman"]], "comicvine"),
    volume: scalar([["comicvine", "2016"]], "comicvine"),
    issueNumber: scalar([["comicvine", "12"], ["metron", "012"]]),
    title: scalar([["comicvine", "I Am Bane"], ["metron", "Bane"]], "metron"),
    // Publication: one conflict
    publisher: scalar([["comicvine", "DC"], ["metron", "DC Comics"]]),
    // Story: mixed-source list
    characters: {
      kind: "array",
      items: [
        { itemKey: "bat", displayValue: "Batman", source: "comicvine", selected: true },
        { itemKey: "bane", displayValue: "Bane", source: "metron", selected: false },
      ],
    },
  };

  const renderBody = (filter: any = "all") =>
    render(
      <ReconcilerBody
        state={state}
        filter={filter}
        activeSources={["comicvine", "metron"] as any}
        onSelectScalar={jest.fn()}
        onToggleItem={jest.fn()}
      />,
    );

  it("groups fields by meaning, each heading counting the fields that differ", () => {
    renderBody();
    const headings = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(["Identity 2 of 4 differ", "Publication 1 of 1 differ", "Story 1 of 1 differ"]);
    expect(screen.getByRole("region", { name: /Identity/ })).toBeInTheDocument();
  });

  it("orders differing fields first and collapses the ones whose sources agree", async () => {
    renderBody();
    const identity = screen.getByRole("region", { name: /Identity/ });
    const rows = () => within(identity).getAllByRole("group").map((g) => g.getAttribute("data-field"));
    expect(rows()).toEqual(["issueNumber", "title"]);
    const toggle = within(identity).getByRole("button", { name: "Show 2 matching fields" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(within(identity).getByRole("button", { name: "Hide 2 matching fields" })).toHaveAttribute("aria-expanded", "true");
    expect(rows()).toEqual(["issueNumber", "title", "series", "volume"]);
    expect(within(screen.getByRole("group", { name: "Series" })).getByTestId("reconciler-chosen-source")).toHaveTextContent("CV Metron agree");
  });

  it("the matching-fields toggle uses the slim linear chevron, never the filled-triangle glyph", async () => {
    renderBody();
    const toggle = within(screen.getByRole("region", { name: /Identity/ })).getByRole("button", { name: /matching field/ });
    expect(toggle.querySelector("i")!.className).toContain("icon-[solar--alt-arrow-down-linear]");
    await userEvent.click(toggle);
    expect(toggle.querySelector("i")!.className).toContain("icon-[solar--alt-arrow-up-linear]");
    expect(document.body.innerHTML).not.toMatch(/alt-arrow-[a-z]+-bold/);
  });

  it("rows are labelled groups; only unresolved rows carry a Conflict badge", () => {
    renderBody();
    expect(screen.getByRole("group", { name: "Issue Number" })).toBeInTheDocument();
    expect(screen.getAllByText("Conflict")).toHaveLength(2);
    expect(within(screen.getByRole("group", { name: "Title" })).queryByText("Conflict")).not.toBeInTheDocument();
  });

  it("the Conflicts filter shows only fields that still need a value; Changed shows every differing field", () => {
    const { unmount } = renderBody("conflicts");
    expect(screen.getAllByRole("group").map((g) => g.getAttribute("data-field"))).toEqual(["issueNumber", "publisher"]);
    unmount();
    renderBody("changed");
    expect(screen.getAllByRole("group").map((g) => g.getAttribute("data-field"))).toEqual([
      "issueNumber",
      "title",
      "publisher",
      "characters",
    ]);
    expect(screen.queryByRole("button", { name: /matching field/ })).not.toBeInTheDocument();
  });

  it("shows a quiet sentence when a filter matches nothing", () => {
    render(
      <ReconcilerBody
        state={{ series: scalar([["comicvine", "Batman"]], "comicvine") } as any}
        filter="conflicts"
        activeSources={["comicvine"] as any}
        onSelectScalar={jest.fn()}
        onToggleItem={jest.fn()}
      />,
    );
    expect(screen.getByText("No conflicts left: every field has a value.")).toBeInTheDocument();
  });
});
