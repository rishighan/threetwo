import React from "react";
import { render, screen, within, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { ServiceStatuses } from "../ServiceStatuses";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));

const CORE = "threetwo-core-service";
const META = "threetwo-metadata-service";
const svc = (name: string, nodes: string[], o: Record<string, unknown> = {}) => ({
  name,
  fullName: name,
  metadata: {},
  local: false,
  available: true,
  nodes,
  ...o,
});

const SAMPLE = [
  svc("$node", [CORE, META]),
  svc("opds", [CORE], { local: true, settings: { port: 3001 } }),
  svc("openapi", [CORE], { settings: { openapi: { huge: "DISTINCTIVE_SETTINGS_SECRET" } } }),
  svc("zeta", [CORE]),
  svc("comicvine", [META], { available: false }),
  svc("gcd", [META], { fullName: "v1.gcd", version: 1 }),
];

const renderIt = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ServiceStatuses />
    </QueryClientProvider>,
  );

describe("ServiceStatuses", () => {
  beforeEach(() => (axios as unknown as jest.Mock).mockReset());

  it("renders cards grouped by node with a summary, hiding $node", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: SAMPLE });
    renderIt();
    expect(await screen.findByText("4 of 5 services available")).toBeInTheDocument();
    const core = screen.getByRole("region", { name: CORE });
    const meta = screen.getByRole("region", { name: META });
    expect(within(core).getByText("opds")).toBeInTheDocument();
    expect(within(core).getByText(/port 3001/)).toBeInTheDocument();
    expect(within(meta).getByText("v1.gcd")).toBeInTheDocument();
    expect(within(meta).getByText("v1")).toBeInTheDocument();
    expect(screen.queryByText("$node")).toBeNull();
  });

  it("shows unavailable services first with red Unavailable text", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: SAMPLE });
    renderIt();
    const meta = await screen.findByRole("region", { name: META });
    const items = within(meta).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("comicvine");
    const label = within(items[0]).getByText("Unavailable");
    expect(label.className).toContain("text-red-800");
    expect(within(meta).getAllByText("Unavailable").length).toBe(2); // card + node signal
  });

  it("never renders the settings object", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: SAMPLE });
    const { container } = renderIt();
    await screen.findByText("opds");
    expect(container.textContent).not.toContain("DISTINCTIVE_SETTINGS_SECRET");
  });

  it("shows a spinner while loading", () => {
    (axios as unknown as jest.Mock).mockReturnValue(new Promise(() => {}));
    renderIt();
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("shows an error alert with retry", async () => {
    (axios as unknown as jest.Mock).mockRejectedValueOnce(new Error("down"));
    (axios as unknown as jest.Mock).mockResolvedValue({ data: SAMPLE });
    renderIt();
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not load service status");
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("opds")).toBeInTheDocument();
  });

  it("shows a muted message when empty", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: [svc("$node", [CORE])] });
    renderIt();
    expect(await screen.findByText("No services reported.")).toBeInTheDocument();
  });

  it("flags stale data after a failed refetch and recovers on retry", async () => {
    const m = axios as unknown as jest.Mock;
    m.mockResolvedValueOnce({ data: SAMPLE });
    const { container } = renderIt();
    await screen.findByText("opds");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(container.querySelector("[data-stale]")).toBeNull();
    m.mockRejectedValueOnce(new Error("down"));
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Couldn't refresh service status — showing the last known data from \d{2}:\d{2}:\d{2}/);
    expect(screen.getByText("opds")).toBeInTheDocument();
    expect(container.querySelector("[data-stale]")?.className).toContain("opacity-60");
    m.mockResolvedValueOnce({ data: SAMPLE });
    fireEvent.click(within(alert).getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(container.querySelector("[data-stale]")).toBeNull();
  });
});
