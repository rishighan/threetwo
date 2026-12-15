/**
 * Service Status panel stories. No backend: the react-query cache is seeded (staleTime Infinity); the error
 * story has an empty cache and a failing request (no retry).
 */
import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { surface } from "../../ui/foundations";
import { ServiceStatuses } from "./ServiceStatuses";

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

const ALL_UP = [
  svc("$node", [CORE, META, ACQ]),
  svc("opds", [CORE], { local: true, settings: { port: 3001 } }),
  svc("library", [CORE], { local: true }),
  svc("socket", [CORE], { local: true, settings: { port: 3002 } }),
  svc("comicvine", [META]),
  svc("gcd", [META], { fullName: "v1.gcd", version: 1 }),
  svc("prowlarr", [ACQ]),
  svc("qbittorrent", [ACQ]),
];
const ONE_DOWN = ALL_UP.map((s) => (s.name === "qbittorrent" ? { ...s, available: false } : s));

const withClient = (seed?: unknown[], stale = false) => () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  if (seed) client.setQueryData(["serviceStatus"], { data: seed });
  if (seed && stale) client.getQueryCache().find({ queryKey: ["serviceStatus"] })?.setState({ status: "error", error: new globalThis.Error("refresh failed"), fetchStatus: "idle" });
  return (
    <QueryClientProvider client={client}>
      <div className={`min-h-[300px] p-6 ${surface.page}`}>
        <ServiceStatuses />
      </div>
    </QueryClientProvider>
  );
};

const meta: Meta = { title: "Pages/Settings/Service Status", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

export const AllUp: Story = { render: withClient(ALL_UP) };
export const OneDown: Story = { render: withClient(ONE_DOWN) };
export const StaleAfterFailedRefresh: Story = { render: withClient(ONE_DOWN, true) };
export const Error: Story = { render: withClient() };
