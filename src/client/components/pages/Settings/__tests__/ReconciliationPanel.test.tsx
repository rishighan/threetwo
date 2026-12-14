import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReconciliationPanel } from "../ReconciliationPanel";
import { fetcher } from "../../../../graphql/fetcher";

jest.mock("../../../../graphql/fetcher", () => ({ fetcher: jest.fn() }));

const prefs = {
  id: "1",
  userId: "default",
  conflictResolution: "PRIORITY",
  minConfidenceThreshold: 0.5,
  preferRecent: false,
  autoMerge: { enabled: true, onImport: false, onMetadataUpdate: false },
  sourcePriorities: [
    { source: "COMICVINE", priority: 1, enabled: true, fieldOverrides: [{ field: "title", priority: 3 }] },
    { source: "METRON", priority: 2, enabled: true, fieldOverrides: null },
  ],
};

let saved: any[];
let queryFails: boolean;
beforeEach(() => {
  saved = [];
  queryFails = false;
  (fetcher as jest.Mock).mockImplementation((query: string, variables: any) => async () => {
    if (query.includes("mutation")) {
      saved.push(variables);
      return { updateUserPreferences: prefs };
    }
    if (queryFails) throw new Error("boom");
    return { userPreferences: prefs };
  });
});

const renderPanel = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ReconciliationPanel />
    </QueryClientProvider>
  );

describe("ReconciliationPanel", () => {
  it("renders loaded preferences", async () => {
    renderPanel();
    expect(await screen.findByLabelText("Conflict resolution")).toHaveValue("PRIORITY");
    expect(screen.getByLabelText("Minimum confidence threshold")).toHaveValue(0.5);
    expect(screen.getByLabelText("Prefer recent")).not.toBeChecked();
    expect(screen.getByLabelText("Auto-merge enabled")).toBeChecked();
    expect(screen.getByLabelText("COMICVINE priority")).toHaveValue(1);
    expect(screen.getByLabelText("METRON priority")).toHaveValue(2);
  });

  it("shows an error state when loading fails", async () => {
    queryFails = true;
    renderPanel();
    expect(await screen.findByRole("alert")).toHaveTextContent(/boom/);
  });

  it("shows a loading state", () => {
    renderPanel();
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it("rejects a threshold outside 0..1 and does not save", async () => {
    renderPanel();
    const input = await screen.findByLabelText("Minimum confidence threshold");
    fireEvent.change(input, { target: { value: "1.5" } });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/between 0 and 1/i);
    expect(saved).toHaveLength(0);
  });

  it("saves only changed fields", async () => {
    renderPanel();
    fireEvent.change(await screen.findByLabelText("Conflict resolution"), { target: { value: "HYBRID" } });
    fireEvent.click(screen.getByLabelText("Auto-merge on import"));
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0]).toEqual({
      userId: "default",
      preferences: { conflictResolution: "HYBRID", autoMerge: { enabled: true, onImport: true, onMetadataUpdate: false } },
    });
  });

  it("saves priorities as {source, priority, enabled} rows", async () => {
    renderPanel();
    fireEvent.change(await screen.findByLabelText("METRON priority"), { target: { value: "5" } });
    fireEvent.click(screen.getByLabelText("COMICVINE enabled"));
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(saved).toHaveLength(1));
    expect(saved[0].preferences).toEqual({
      sourcePriorities: [
        { source: "COMICVINE", priority: 1, enabled: false, fieldOverrides: [{ field: "title", priority: 3 }] },
        { source: "METRON", priority: 5, enabled: true },
      ],
    });
  });

  it("does not call save when nothing changed", async () => {
    renderPanel();
    await screen.findByLabelText("Conflict resolution");
    expect(screen.getByRole("button", { name: /save/i })).toBeDisabled();
  });

  it("rejects a priority below 1 and does not save", async () => {
    renderPanel();
    fireEvent.change(await screen.findByLabelText("METRON priority"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/at least 1/i);
    expect(saved).toHaveLength(0);
  });

  it("clears a stale save status when the user edits again", async () => {
    renderPanel();
    fireEvent.change(await screen.findByLabelText("Conflict resolution"), { target: { value: "HYBRID" } });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    await waitFor(() => expect(saved).toHaveLength(1));
    // mock server echoes unchanged prefs, so the form stays dirty; status shows only when clean
    fireEvent.change(screen.getByLabelText("Conflict resolution"), { target: { value: "MANUAL" } });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("clears a stale save failure when the user edits again", async () => {
    (fetcher as jest.Mock).mockImplementation((query: string) => async () => {
      if (query.includes("mutation")) throw new Error("nope");
      return { userPreferences: prefs };
    });
    renderPanel();
    fireEvent.change(await screen.findByLabelText("Conflict resolution"), { target: { value: "HYBRID" } });
    fireEvent.click(screen.getByRole("button", { name: /save/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Save failed/);
    fireEvent.change(screen.getByLabelText("Conflict resolution"), { target: { value: "MANUAL" } });
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
