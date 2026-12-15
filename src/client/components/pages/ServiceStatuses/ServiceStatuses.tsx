import React, { ReactElement, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { LIBRARY_SERVICE_BASE_URI } from "../../../constants/endpoints";
import { Button, SectionHeading, Spinner } from "../../ui/primitives";
import { border, status, surface, text, type } from "../../ui/foundations";

/** One entry of the Moleculer service list. `settings` can be huge (e.g. the OpenAPI schema); only `port` is read. */
interface ServiceInfo {
  name: string;
  fullName?: string;
  version?: string | number;
  settings?: { port?: unknown } & Record<string, unknown>;
  local?: boolean;
  available?: boolean;
  nodes?: string[];
}

interface ServiceEntry {
  key: string;
  label: string;
  version?: string | number;
  available: boolean;
  local: boolean;
  nodes: string[];
  port?: number;
}

const REFRESH_MS = 15_000;
/** Moleculer's internal service; hidden from the cards and not counted anywhere. */
const INTERNAL = "$node";
const UNKNOWN_NODE = "unknown node";

const toEntry = (s: ServiceInfo): ServiceEntry => ({
  key: s.fullName ?? s.name,
  label: s.fullName ?? s.name,
  version: s.version,
  available: s.available === true,
  local: s.local === true,
  nodes: s.nodes?.length ? s.nodes : [UNKNOWN_NODE],
  port: typeof s.settings?.port === "number" ? s.settings.port : undefined,
});

/** Unavailable first, then alphabetical. */
const byStatusThenName = (a: ServiceEntry, b: ServiceEntry) =>
  Number(a.available) - Number(b.available) || a.label.localeCompare(b.label);

/**
 * A service that runs on several nodes shows once in each node's group (the group is the unit of
 * "is this node healthy"), but is counted once in the summary.
 */
export const groupByNode = (list: ServiceInfo[]) => {
  const services = list.filter((s) => s.name !== INTERNAL && s.fullName !== INTERNAL).map(toEntry);
  const nodes = new Map<string, ServiceEntry[]>();
  for (const s of services) {
    for (const n of s.nodes) nodes.set(n, [...(nodes.get(n) ?? []), s]);
  }
  const groups = [...nodes.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([node, items]) => {
      const sorted = [...items].sort(byStatusThenName);
      return { node, services: sorted, down: sorted.filter((s) => !s.available).length };
    });
  return { total: services.length, up: services.filter((s) => s.available).length, groups };
};

const Dot = ({ ok }: { ok: boolean }) => (
  <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${ok ? "bg-green-500" : "bg-red-500"}`} />
);

const Chip = ({ s }: { s: ServiceEntry }) => (
  <li
    className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 ${type.label} ${
      s.available ? `${border.base} ${text.secondary}` : "border-red-300 font-semibold text-red-800 dark:border-red-700 dark:text-red-300"
    }`}
  >
    <Dot ok={s.available} />
    <span>{s.label}{s.version !== undefined && ` v${s.version}`}</span>
    <span className="sr-only">{s.available ? "available" : "unavailable"}</span>
  </li>
);

/** One card per node. All up: collapsed, no names. Any down: expanded showing only the unavailable ones. */
const NodeCard = ({ node, services, down }: { node: string; services: ServiceEntry[]; down: number }) => {
  const [open, setOpen] = useState<boolean | undefined>(undefined);
  const [showAll, setShowAll] = useState(false);
  const total = services.length;
  const ok = down === 0;
  const expanded = open ?? !ok;
  const visible = !ok && !showAll ? services.filter((s) => !s.available) : services;
  const listId = `svc-${node}`;
  return (
    <section aria-label={node} className={`rounded-lg border p-4 ${border.base} ${surface.base}`}>
      <h3 className={`${type.body} font-semibold ${text.primary}`}>{node}</h3>
      <p className="mt-2 flex items-center gap-2">
        <Dot ok={ok} />
        <span className={`text-lg font-semibold ${ok ? "text-green-800 dark:text-green-300" : "text-red-800 dark:text-red-300"}`}>
          {ok ? `All ${total} services up` : `${down} of ${total} services down`}
        </span>
      </p>
      <div className="mt-2">
        {ok ? (
          <Button variant="ghost" size="sm" aria-expanded={expanded} aria-controls={listId} onClick={() => setOpen(!expanded)}>
            {expanded ? "Hide services" : "Show services"}
          </Button>
        ) : (
          <Button variant="ghost" size="sm" aria-expanded={showAll} aria-controls={listId} onClick={() => setShowAll(!showAll)}>
            {showAll ? "Show only unavailable" : "Show all"}
          </Button>
        )}
      </div>
      <ul id={listId} hidden={!expanded} className="mt-2 flex flex-wrap gap-2">
        {expanded && visible.map((s) => <Chip key={s.key} s={s} />)}
      </ul>
    </section>
  );
};

export const ServiceStatuses = (): ReactElement => {
  const { data, isLoading, isError, refetch, isFetching, dataUpdatedAt } = useQuery({
    queryKey: ["serviceStatus"],
    queryFn: async () =>
      axios({ url: `${LIBRARY_SERVICE_BASE_URI}/getHealthInformation`, method: "GET" }),
    refetchInterval: REFRESH_MS,
  });
  const list: ServiceInfo[] | undefined = Array.isArray(data?.data) ? data?.data : undefined;
  const summary = useMemo(() => (list ? groupByNode(list) : undefined), [list]);

  let body: ReactElement;
  if (isLoading) {
    body = <Spinner label="Loading service status" />;
  } else if (!summary) {
    body = isError || data ? (
      <div role="alert" className={`flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 text-sm ${status.danger}`}>
        <span>Could not load service status.</span>
        <Button variant="danger" size="sm" onClick={() => refetch()}>Retry</Button>
      </div>
    ) : (
      <p className={`${type.body} ${text.muted}`}>No service information available.</p>
    );
  } else if (summary.total === 0) {
    body = <p className={`${type.body} ${text.muted}`}>No services reported.</p>;
  } else {
    const nodeCount = summary.groups.length;
    const nodesUp = summary.groups.filter((g) => g.down === 0).length;
    const upTotal = summary.groups.reduce((n, g) => n + g.services.length - g.down, 0);
    const total = summary.groups.reduce((n, g) => n + g.services.length, 0);
    const stale = isError;
    body = (
      <div className="space-y-4">
        {stale && (
          <div role="alert" className={`flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 text-sm ${status.danger}`}>
            <span>Couldn't refresh service status — showing the last known data from {new Date(dataUpdatedAt).toLocaleTimeString("en-GB")}</span>
            <Button variant="danger" size="sm" onClick={() => refetch()}>Retry</Button>
          </div>
        )}
        <div className={`space-y-4 ${stale ? "opacity-60" : ""}`} data-stale={stale || undefined}>
          <p className={`flex items-center gap-2 ${type.body} ${text.secondary}`} aria-live="polite">
            <Dot ok={upTotal === total} />
            <strong>{upTotal} of {total} services up</strong>
            <span className={text.muted}>· {nodesUp} of {nodeCount} nodes fully up</span>
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {summary.groups.map((g) => <NodeCard key={g.node} node={g.node} services={g.services} down={g.down} />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <SectionHeading>Core Services</SectionHeading>
          <p className={`-mt-2 mb-3 ${type.body} ${text.muted}`}>Statuses for core services</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => refetch()} loading={isFetching && !isLoading}>Refresh</Button>
      </div>
      {body}
    </div>
  );
};
