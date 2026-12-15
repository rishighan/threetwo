import React from "react";
import { render, screen, within, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { ServiceStatuses } from "../ServiceStatuses";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));

const CORE = "threetwo-core-service";
const META = "threetwo-metadata-service";
const ACQ = "threetwo-acquisition-service";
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
  svc("prowlarr", [ACQ]),
];

const renderIt = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ServiceStatuses />
    </QueryClientProvider>,
  );

describe("ServiceStatuses", () => {
  beforeEach(() => (axios as unknown as jest.Mock).mockReset());

  it("renders one card per node with a summary, hiding $node", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: SAMPLE });
    renderIt();
    expect(await screen.findByText("5 of 6 services up")).toBeInTheDocument();
    expect(screen.getByText(/2 of 3 nodes fully up/)).toBeInTheDocument();
    expect(screen.getAllByRole("region")).toHaveLength(3);
    expect(within(screen.getByRole("region", { name: CORE })).getByText("All 3 services up")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: ACQ })).getByText("All 1 services up")).toBeInTheDocument();
    expect(screen.queryByText("$node")).toBeNull();
  });

  it("keeps service names hidden when all are up, and toggles them", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: SAMPLE });
    renderIt();
    const core = await screen.findByRole("region", { name: CORE });
    expect(within(core).queryByText("opds")).toBeNull();
    const toggle = within(core).getByRole("button", { name: "Show services" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(within(core).getByText("opds")).toBeInTheDocument();
    expect(within(core).getByRole("button", { name: "Hide services" })).toHaveAttribute("aria-expanded", "true");
  });

  it("auto-expands a node with a failing service, showing only that one in red", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: SAMPLE });
    renderIt();
    const meta = await screen.findByRole("region", { name: META });
    expect(within(meta).getByText("1 of 2 services down")).toBeInTheDocument();
    const items = within(meta).getAllByRole("listitem");
    expect(items).toHaveLength(1);
    expect(items[0]).toHaveTextContent("comicvine");
    expect(items[0]).toHaveTextContent("unavailable");
    expect(items[0].querySelector(".text-red-800")).not.toBeNull();
    expect(within(meta).queryByText("v1.gcd v1")).toBeNull();
    fireEvent.click(within(meta).getByRole("button", { name: "Show all" }));
    expect(within(meta).getAllByRole("listitem")).toHaveLength(2);
    expect(within(meta).getByText("v1.gcd v1")).toBeInTheDocument();
  });

  it("never renders the settings object", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: SAMPLE });
    const { container } = renderIt();
    const core = await screen.findByRole("region", { name: CORE });
    fireEvent.click(within(core).getByRole("button", { name: "Show services" }));
    expect(screen.getByText("openapi")).toBeInTheDocument();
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
    expect(await screen.findByRole("region", { name: CORE })).toBeInTheDocument();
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
    await screen.findByRole("region", { name: CORE });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(container.querySelector("[data-stale]")).toBeNull();
    m.mockRejectedValueOnce(new Error("down"));
    fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent(/Couldn't refresh service status — showing the last known data from \d{2}:\d{2}:\d{2}/);
    expect(screen.getByRole("region", { name: CORE })).toBeInTheDocument();
    expect(container.querySelector("[data-stale]")?.className).toContain("opacity-60");
    m.mockResolvedValueOnce({ data: SAMPLE });
    fireEvent.click(within(alert).getByRole("button", { name: "Retry" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
    expect(container.querySelector("[data-stale]")).toBeNull();
  });
});
