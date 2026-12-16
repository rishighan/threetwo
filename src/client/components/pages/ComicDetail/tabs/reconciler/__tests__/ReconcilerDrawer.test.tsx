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
  it("reads (keyboard only, vaul swallows pointer events in jsdom): comic name, status, groups with conflicts first, then Reset to saved, Save and Cancel", async () => {
    const onOpenChange = jest.fn();
    render(<ReconcilerDrawer open onOpenChange={onOpenChange} sourcedMetadata={{} as any} onSave={jest.fn()} />);

    const dialog = await screen.findByRole("dialog");
    // named by the VISIBLE title (the comic's name), described by the eyebrow + the status line; no hidden label
    expect(dialog).toHaveAccessibleName("Batman");
    const titleEl = document.getElementById(dialog.getAttribute("aria-labelledby")!)!;
    expect(titleEl).toBe(screen.getByRole("heading", { level: 2, name: "Batman" }));
    expect(titleEl.closest(".sr-only")).toBeNull();
    expect(dialog).toHaveAccessibleDescription("Reconcile metadata 1 conflict");
    expect(screen.queryByText("Reconcile metadata sources")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save Canonical Record" })).toHaveAccessibleDescription("1 conflict");
    expect(screen.getAllByRole("status")).toHaveLength(1);

    const order = [
      screen.getByRole("heading", { level: 2, name: "Batman" }),
      screen.getByText("1 conflict"),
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

describe("ReconcilerDrawer has one layout", () => {
  it("has no view switch and never reads a stored view preference; the source columns are always there", async () => {
    window.localStorage.setItem("reconciler.view", "anything");
    const getItem = jest.spyOn(Storage.prototype, "getItem");
    render(<ReconcilerDrawer open onOpenChange={jest.fn()} sourcedMetadata={{} as any} onSave={jest.fn()} />);
    await screen.findByRole("dialog");
    expect(screen.getAllByTestId("reconciler-source-columns")).toHaveLength(1);
    expect(screen.queryByText(/merged/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "View" })).not.toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    expect(document.querySelector("fieldset, legend")).toBeNull();
    expect(getItem).not.toHaveBeenCalledWith("reconciler.view");
    getItem.mockRestore();
    // the stored value is left alone
    expect(window.localStorage.getItem("reconciler.view")).toBe("anything");
    window.localStorage.removeItem("reconciler.view");
  });
});
