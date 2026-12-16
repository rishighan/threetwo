import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { AirDCPPHubsForm } from "../AirDCPPSettings/AirDCPPHubsForm";
import { SettingsApiError } from "../api";
import * as hooks from "../hooks";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("../hooks");
jest.mock("react-select", () => ({
  __esModule: true,
  default: ({ options, value, onChange }: any) => (
    <div>
      <div data-testid="selected">{(value || []).map((v: any) => v.label).join(",")}</div>
      {options.map((o: any) => (
        <button type="button" key={o.value} onClick={() => onChange([o])}>
          pick {o.label}
        </button>
      ))}
      <button type="button" onClick={() => onChange([])}>clear</button>
    </div>
  ),
}));

const hubsResponse = { data: [{ hub_url: "adcs://a", identity: { name: "Hub A" } }] };
const patchAsync = jest.fn();
const refetch = jest.fn();
const reset = jest.fn();
const KEY = "acquisition.airdcpp.hubs";
let valuesData: any;

const wrap = (client: QueryClient) => (
  <QueryClientProvider client={client}>
    <AirDCPPHubsForm />
  </QueryClientProvider>
);

beforeEach(() => {
  jest.clearAllMocks();
  valuesData = { version: 5, values: { [KEY]: { source: "default" } } };
  (axios as unknown as jest.Mock).mockResolvedValue(hubsResponse);
  (hooks.useSettingsValues as jest.Mock).mockImplementation(() => ({
    data: valuesData,
    isLoading: false,
    refetch,
  }));
  (hooks.usePatchSettings as jest.Mock).mockImplementation(() => ({
    mutateAsync: patchAsync,
    isError: false,
    reset,
  }));
});

const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } });

describe("AirDCPPHubsForm", () => {
  it("renders the static instructions as an info Alert (polite status), not an alert", async () => {
    render(wrap(client()));
    expect((await screen.findByText(/will replace/)).closest("[role=status]")).not.toBeNull();
    expect(screen.queryByRole("alert", { name: /will replace/ })).toBeNull();
    expect(screen.queryByText(/will replace/, { selector: "[role=alert] *" })).toBeNull();
  });

  it("calls getHubs with an empty body and saves hub objects with values.version", async () => {
    patchAsync.mockResolvedValue({});
    render(wrap(client()));
    fireEvent.click(await screen.findByText("pick Hub A"));
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() =>
      expect(patchAsync).toHaveBeenCalledWith({
        baseVersion: 5,
        changes: { [KEY]: [{ value: "adcs://a", label: "Hub A" }] },
      }),
    );
    expect((axios as unknown as jest.Mock).mock.calls[0][0].data).toEqual({});
  });

  it("keeps an in-progress selection across re-renders with the same data", async () => {
    const c = client();
    const { rerender } = render(wrap(c));
    fireEvent.click(await screen.findByText("pick Hub A"));
    expect(screen.getByTestId("selected")).toHaveTextContent("Hub A");
    rerender(wrap(c));
    rerender(wrap(c));
    expect(screen.getByTestId("selected")).toHaveTextContent("Hub A");
  });

  it("shows a reload prompt on 409 and refetches without overwriting", async () => {
    patchAsync.mockRejectedValue(new SettingsApiError("stale", 409, { currentVersion: 6 }));
    render(wrap(client()));
    fireEvent.click(await screen.findByText("pick Hub A"));
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText(/Settings changed elsewhere, reload/)).toBeInTheDocument();
    expect(refetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(refetch).toHaveBeenCalled();
    expect(reset).toHaveBeenCalled();
    expect(screen.queryByText(/Settings changed elsewhere/)).toBeNull();
  });

  it("shows the 422 message", async () => {
    patchAsync.mockRejectedValue(new SettingsApiError("bad hubs", 422, { errors: { [KEY]: "invalid hub list" } }));
    render(wrap(client()));
    fireEvent.click(await screen.findByText("pick Hub A"));
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText(/invalid hub list/)).toBeInTheDocument();
  });

  it("surfaces getHubs errors and keeps stored hubs clearable", async () => {
    valuesData = { version: 5, values: { [KEY]: { source: "db", value: [{ value: "adcs://old", label: "Old" }] } } };
    (axios as unknown as jest.Mock).mockRejectedValue(new Error("connect ECONNREFUSED"));
    patchAsync.mockResolvedValue({});
    render(wrap(client()));
    expect(await screen.findByText(/Could not load hubs from AirDC\+\+/)).toBeInTheDocument();
    expect(screen.queryByText(/No configured hubs/)).toBeNull();
    expect(screen.getByTestId("selected")).toHaveTextContent("Old");
    fireEvent.click(screen.getByRole("button", { name: "clear" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(patchAsync).toHaveBeenCalledWith({ baseVersion: 5, changes: { [KEY]: [] } }));
  });
});
