import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ReconcilerHeader, RECONCILER_SUMMARY_ID } from "../ReconcilerHeader";
import { ReconcilerFooter } from "../ReconcilerFooter";
import { ReconcilerBody } from "../ReconcilerBody";
import { ScalarFieldRow } from "../ReconcilerFieldRows";
import { conflictText, text } from "../../../../../ui/foundations";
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
      summary: { differ: 4, conflicts: 3 },
      onClose: jest.fn(),
      ...over,
    };
    render(<ReconcilerHeader {...props} />);
    return props;
  };

  it("names the comic as the heading, then one status line", () => {
    setup();
    expect(screen.getByRole("heading", { level: 2, name: "Batman #12" })).toBeInTheDocument();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("3 conflicts");
    expect(status.className).toContain(conflictText);
    expect(status.className).not.toContain(text.muted);
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(screen.getAllByRole("status")).toHaveLength(1);
    // secondary text trimmed: no "K selected" count
    expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
  });

  it("has no filter: no All / Conflicts / Changed radios", () => {
    setup();
    expect(screen.queryByRole("group", { name: "Show fields" })).not.toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("header = eyebrow + title + status line + Close; Close sits on the title row, far right; no Reset in the header", async () => {
    const p = setup();
    const h2 = screen.getByRole("heading", { level: 2, name: "Batman #12" });
    const close = screen.getByRole("button", { name: "Close" });
    // same row as the title (SectionHeading's actions slot, ml-auto), not a separate top bar
    const titleRow = h2.parentElement!;
    expect(titleRow.contains(close)).toBe(true);
    expect(close.parentElement!.className).toContain("ml-auto");
    expect(titleRow.lastElementChild!.contains(close)).toBe(true);
    // the eyebrow is the only thing above the title row
    expect(titleRow.previousElementSibling).toHaveTextContent("Reconcile metadata");
    expect(titleRow.previousElementSibling!.previousElementSibling).toBeNull();
    expect(screen.queryByRole("button", { name: /Reset/ })).not.toBeInTheDocument();
    await userEvent.click(close);
    expect(p.onClose).toHaveBeenCalled();
  });

  it("'Ready to save' keeps the muted status colour", () => {
    setup({ summary: { differ: 4, conflicts: 0 } });
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Ready to save");
    expect(status.className).toContain(text.muted);
    expect(status.className).not.toContain(conflictText);
  });

  it("has no 'Use all from' row in the title zone", () => {
    setup();
    expect(screen.queryByTestId("reconciler-controls")).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Use all values from one source" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Use all/ })).not.toBeInTheDocument();
  });

  it("has no raw hex colours or blue/purple/orange/teal source tints", () => {
    setup();
    expect(document.body.innerHTML).not.toMatch(/bg-\[#|purple|orange|teal/);
  });
});

describe("summary helpers", () => {
  it("builds the status line with singulars and plurals", () => {
    expect(summaryLine({ differ: 1, conflicts: 1 })).toBe("1 conflict");
    expect(summaryLine({ differ: 5, conflicts: 3 })).toBe("3 conflicts");
    expect(summaryLine({ differ: 5, conflicts: 0 })).toBe("Ready to save");
    expect(summaryLine({ differ: 0, conflicts: 0 })).toBe("Ready to save");
    expect(summaryLine({ differ: 9, conflicts: 2 })).not.toMatch(/differ|resolve|·/);
  });

  it("counts fields that differ and conflicts", () => {
    const state: any = {
      title: scalar([["comicvine", "A"], ["metron", "B"]]),
      series: scalar([["comicvine", "X"], ["metron", "X"]], "comicvine"),
      genres: { kind: "array", items: [{ itemKey: "a", source: "comicvine", selected: true }, { itemKey: "b", source: "metron", selected: true }] },
    };
    expect(summarize(state, 1)).toEqual({ differ: 2, conflicts: 1 });
  });

  it("names the comic from the record", () => {
    expect(comicIdentity({ series: { value: "Batman", source: "comicvine" }, issueNumber: { value: "12", source: "metron" } } as any)).toBe("Batman #12");
    expect(comicIdentity({ title: { value: "One-shot", source: "comicvine" } } as any)).toBe("One-shot");
    expect(comicIdentity({} as any)).toBe("Untitled comic");
  });
});

describe("reconciler pinned action bar", () => {
  it("Reset to saved (tertiary) on the left; status, Save (primary) then Cancel on the right; Save is disabled until resolved", async () => {
    const onSave = jest.fn();
    const onCancel = jest.fn();
    const onReset = jest.fn();
    const record = { title: "x" } as any;
    const { container, rerender } = render(
      <ReconcilerFooter unresolvedCount={2} canonicalRecord={record} onCancel={onCancel} onSave={onSave} onReset={onReset} />,
    );
    expect((container.firstChild as HTMLElement).className).toContain("sticky");
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Reset to saved", "Save Canonical Record", "Cancel"]);
    // Save carries the Solar bold-duotone diskette glyph (20px, decorative); its name is still the label alone
    const saveIcon = buttons[1].querySelector("i")!;
    expect(saveIcon.className).toContain("solar--diskette-bold-duotone");
    expect(saveIcon.className).toContain("h-5 w-5");
    expect(saveIcon).toHaveAttribute("aria-hidden", "true");
    expect(buttons[1]).toHaveAccessibleName("Save Canonical Record");
    // Reset is the quiet ghost button, alone on the left; Save and Cancel are grouped on the right
    expect(buttons[0].className).not.toMatch(/\bborder\b/);
    const right = buttons[1].parentElement!;
    expect(right.className).toContain("ml-auto");
    expect(right.contains(buttons[0])).toBe(false);
    expect(right.contains(buttons[2])).toBe(true);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.queryByText(/conflicts?$|Ready to save|Resolve \d+/)).not.toBeInTheDocument();
    expect(buttons[1]).toHaveAttribute("aria-describedby", RECONCILER_SUMMARY_ID);
    expect(buttons[1]).toBeDisabled();
    await userEvent.click(buttons[2]);
    expect(onCancel).toHaveBeenCalled();
    buttons[0].focus();
    await userEvent.keyboard("{Enter}");
    expect(onReset).toHaveBeenCalledTimes(1);
    rerender(<ReconcilerFooter unresolvedCount={0} canonicalRecord={record} onCancel={onCancel} onSave={onSave} onReset={onReset} />);
    expect(screen.queryByText("Ready to save")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Save Canonical Record" }));
    expect(onSave).toHaveBeenCalledWith(record);
  });
});

describe("reconciler rows", () => {
  it("one pressable cell per source, each a button named by its source", async () => {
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

  it("an unresolved field shows one Conflict badge and asks to pick one", () => {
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
    expect(screen.getByText("Pick one")).toBeInTheDocument();
  });

  it("a single-source field is one selectable cell; the other source column is empty", () => {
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
    expect(screen.getByRole("button", { name: "ComicVine: Only" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("button")).toHaveLength(1);
    expect(screen.getByText("No value from Metron")).toBeInTheDocument();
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

  const renderBody = () =>
    render(
      <ReconcilerBody
        state={state}
        activeSources={["comicvine", "metron"] as any}
        onSelectScalar={jest.fn()}
        onToggleItem={jest.fn()}
      />,
    );

  it("groups fields by meaning under plain headings (no per-group 'x of y differ': the status line has the count)", () => {
    renderBody();
    const headings = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(["Identity", "Publication", "Story"]);
    expect(screen.queryByText(/of \d+ differ/)).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: /Identity/ })).toBeInTheDocument();
  });

  it("orders differing fields first and shows every field expanded, the agreeing ones lighter", () => {
    renderBody();
    const identity = screen.getByRole("region", { name: /Identity/ });
    const rows = within(identity).getAllByRole("group");
    expect(rows.map((g) => g.getAttribute("data-field"))).toEqual(["issueNumber", "title", "series", "volume"]);
    expect(rows.map((g) => g.hasAttribute("data-matching"))).toEqual([false, false, true, true]);
    expect(screen.queryByRole("button", { name: /matching field/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { expanded: false })).not.toBeInTheDocument();
    const series = screen.getByRole("group", { name: "Series" });
    // quiet, but fully visible with its values and source cells; no conflict rule, no hint
    expect(series.className).toContain("border-l-transparent");
    expect(within(series).queryByTestId("reconciler-pick-hint")).not.toBeInTheDocument();
    expect(within(series).getAllByRole("button").length).toBeGreaterThan(0);
    // lighter: the unselected options of an agreeing row have no box; the selected one keeps its look
    const [picked, other] = within(series).getAllByRole("button");
    expect(picked).toHaveAttribute("aria-pressed", "true");
    expect(other.className).toContain("border-transparent");
    expect(within(screen.getByRole("group", { name: "Title" })).getByRole("button", { name: "ComicVine: I Am Bane" }).className).not.toContain(
      "border-transparent",
    );
  });

  it("fewer rules: no rule between rows or under headings, one hairline between groups", () => {
    const { container } = renderBody();
    for (const row of screen.getAllByRole("group")) expect(row.className).not.toMatch(/\bborder-b\b/);
    const sections = Array.from(container.querySelectorAll("section"));
    expect(sections[0].className).toContain("first-of-type:border-t-0");
    for (const s of sections) {
      expect(s.className).toMatch(/\bborder-t\b/);
      expect(s.querySelector(".border-b")).toBeNull();
    }
  });

  it("rows are labelled groups; only unresolved rows carry a Conflict badge", () => {
    renderBody();
    expect(screen.getByRole("group", { name: "Issue Number" })).toBeInTheDocument();
    expect(screen.getAllByText("Conflict")).toHaveLength(2);
    expect(within(screen.getByRole("group", { name: "Title" })).queryByText("Conflict")).not.toBeInTheDocument();
  });

  it("shows a quiet sentence when there is nothing to reconcile", () => {
    render(<ReconcilerBody state={{} as any} activeSources={[] as any} onSelectScalar={jest.fn()} onToggleItem={jest.fn()} />);
    expect(screen.getByText("No metadata to reconcile.")).toBeInTheDocument();
  });
});
