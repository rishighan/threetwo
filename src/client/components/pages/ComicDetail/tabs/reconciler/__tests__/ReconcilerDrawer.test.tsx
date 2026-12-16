import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const selectScalar = jest.fn();
const setBaseSource = jest.fn();
const reset = jest.fn();
const toggleItem = jest.fn();

jest.mock("../useReconciler", () => {
  const actual = jest.requireActual("../useReconciler");
  return {
    ...actual,
    useReconciler: () => ({
      state: {
        series: { kind: "scalar", candidates: [{ source: "comicvine", value: "Batman" }, { source: "metron", value: "Batman" }], selectedSource: "comicvine" },
        issueNumber: { kind: "scalar", candidates: [{ source: "comicvine", value: "12" }, { source: "metron", value: "012" }], selectedSource: null },
        publisher: { kind: "scalar", candidates: [{ source: "comicvine", value: "DC Comics" }], selectedSource: "comicvine" },
      },
      unresolvedCount: 1,
      hasConflicts: true,
      canonicalRecord: { series: { value: "Batman", source: "comicvine" }, publisher: { value: "DC Comics", source: "comicvine" } },
      selectScalar,
      setUserValue: jest.fn(),
      toggleItem,
      setBaseSource,
      reset,
    }),
  };
});

import { ReconcilerDrawer } from "../ReconcilerDrawer";

beforeAll(() => {
  // vaul reads these in jsdom
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as any;
});

describe("ReconcilerDrawer reading order", () => {
  it("reads (keyboard only, vaul swallows pointer events in jsdom): comic name, status, view switch, groups with conflicts first, then Reset to saved, Save and Cancel", async () => {
    const onOpenChange = jest.fn();
    render(<ReconcilerDrawer open onOpenChange={onOpenChange} sourcedMetadata={{} as any} onSave={jest.fn()} />);

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toHaveAccessibleDescription("1 field differs · 1 conflict");

    const order = [
      screen.getByRole("heading", { level: 2, name: "Batman" }),
      screen.getByText("1 field differs · 1 conflict"),
      screen.getByRole("group", { name: "View" }),
      screen.getByRole("heading", { level: 3, name: /Identity/ }),
      screen.getByRole("group", { name: "Issue Number" }),
      screen.getByRole("group", { name: "Series" }),
      screen.getByRole("heading", { level: 3, name: /Publication/ }),
      screen.getByRole("button", { name: "Reset to saved" }),
      screen.getByRole("button", { name: "Save Canonical Record" }),
      screen.getByRole("button", { name: "Cancel" }),
    ];
    for (let i = 1; i < order.length; i++) {
      expect(order[i - 1].compareDocumentPosition(order[i]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
    expect(screen.getByRole("button", { name: "Save Canonical Record" })).toBeDisabled();

    screen.getByRole("button", { name: "Metron: 012" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(selectScalar).toHaveBeenCalledWith("issueNumber", "metron");
    screen.getByRole("button", { name: "Use all from Metron" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(setBaseSource).toHaveBeenCalledWith("metron");
    screen.getByRole("button", { name: "Reset to saved" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(reset).toHaveBeenCalled();
    // Close is on the title row; Reset is not in the header
    expect(screen.getByRole("heading", { level: 2, name: "Batman" }).parentElement!.contains(screen.getByRole("button", { name: "Close" }))).toBe(true);
    screen.getByRole("button", { name: "Cancel" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("ReconcilerDrawer view preference", () => {
  beforeEach(() => window.localStorage.clear());

  it("opens side by side by default, switches to Merged from the keyboard, and remembers it", async () => {
    const first = render(<ReconcilerDrawer open onOpenChange={jest.fn()} sourcedMetadata={{} as any} onSave={jest.fn()} />);
    await screen.findByRole("dialog");
    expect(screen.getByRole("radio", { name: "Side by side" })).toBeChecked();
    expect(screen.getAllByTestId("reconciler-source-columns").length).toBeGreaterThan(0);

    screen.getByRole("radio", { name: "Side by side" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Merged" })).toBeChecked();
    expect(screen.queryByTestId("reconciler-source-columns")).not.toBeInTheDocument();
    expect(window.localStorage.getItem("reconciler.view")).toBe("merged");
    // same selection model in both views
    screen.getByRole("button", { name: "Metron: 012" }).focus();
    await userEvent.keyboard("{Enter}");
    expect(selectScalar).toHaveBeenLastCalledWith("issueNumber", "metron");
    first.unmount();

    render(<ReconcilerDrawer open onOpenChange={jest.fn()} sourcedMetadata={{} as any} onSave={jest.fn()} />);
    await screen.findByRole("dialog");
    expect(screen.getByRole("radio", { name: "Merged" })).toBeChecked();
  });
});
