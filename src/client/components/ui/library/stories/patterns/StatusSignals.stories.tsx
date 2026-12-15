import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Pill } from "../../../primitives";
import { surface } from "../../../foundations";
import { ServiceStatuses } from "../../../../pages/ServiceStatuses/ServiceStatuses";
import { patternMeta } from "./patternMeta";

const meta: Meta = {
  title: "Patterns/Status signals",
  tags: ["patterns", "autodocs"],
  ...patternMeta({
    intro: "How the app says what state something is in: a Pill with a dot per item, a per-node card that groups them, and a stale-data banner when a refresh fails but old data is still shown.",
    useWhen: [
      "A Pill for every state (available/unavailable, connected, failed, downloading), with the state's name as text.",
      "A per-node card when items belong to a machine or service group.",
      "A stale banner (`role=\"alert\"`, `foundations.status.danger`) above dimmed old data when a refresh fails.",
    ],
    dont: [
      "Don't signal state with colour alone; the Pill text always says it.",
      "Don't put a glyph in a Pill, and don't use a Badge for a state.",
      "Don't blank the screen when a refresh fails if you still have data; keep it and show the banner.",
    ],
  }),
};
export default meta;
type Story = StoryObj;

export const PillsWithDots: Story = {
  name: "Pills with a dot",
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Pill tone="success">Available</Pill>
      <Pill tone="danger">Unavailable</Pill>
      <Pill tone="warning">Degraded</Pill>
      <Pill tone="info" pulse>Downloading</Pill>
      <Pill tone="neutral">Idle</Pill>
      <Pill tone="success" dot={false}>7 of 8 services up</Pill>
    </div>
  ),
};

const CORE = "threetwo-core-service";
const META = "threetwo-metadata-service";
const ACQ = "threetwo-acquisition-service";
const svc = (name: string, nodes: string[], o: Record<string, unknown> = {}) => ({ name, fullName: name, metadata: {}, local: false, available: true, nodes, ...o });
const SEED = [
  svc("$node", [CORE, META, ACQ]),
  svc("library", [CORE], { local: true }),
  svc("comicvine", [META]),
  svc("prowlarr", [ACQ]),
  svc("qbittorrent", [ACQ], { available: false }),
];

const withClient = (stale: boolean) => () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(["serviceStatus"], { data: SEED });
  if (stale) client.getQueryCache().find({ queryKey: ["serviceStatus"] })?.setState({ status: "error", error: new globalThis.Error("refresh failed"), fetchStatus: "idle" });
  return (
    <QueryClientProvider client={client}>
      <div className={`p-6 ${surface.page}`}>
        <ServiceStatuses />
      </div>
    </QueryClientProvider>
  );
};

export const NodeCards: Story = { name: "Per-node cards (one service down)", render: withClient(false) };
export const StaleBanner: Story = { name: "Stale-data banner after a failed refresh", render: withClient(true) };
