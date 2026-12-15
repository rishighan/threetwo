import React, { ReactElement, useMemo } from "react";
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

const Signal = ({ available }: { available: boolean }) => (
  <span className="inline-flex items-center gap-1.5">
    <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-full ${available ? "bg-green-500" : "bg-red-500"}`} />
    <span className={`${type.label} ${available ? "text-green-800 dark:text-green-300" : "font-semibold text-red-800 dark:text-red-300"}`}>
      {available ? "Available" : "Unavailable"}
    </span>
  </span>
);

const ServiceCard = ({ s, node }: { s: ServiceEntry; node: string }) => {
  const others = s.nodes.filter((n) => n !== node);
  return (
    <li className={`rounded-lg border p-3 ${border.base} ${surface.base}`} aria-label={`${s.label}, ${s.available ? "available" : "unavailable"}`}>
      <div className="flex items-start justify-between gap-2">
        <span className={`break-all font-semibold ${text.primary}`}>
          {s.label}
          {s.version !== undefined && <span className={`ml-1 font-normal ${text.muted}`}>v{s.version}</span>}
        </span>
        <Signal available={s.available} />
      </div>
      <p className={`mt-1 ${type.label} ${text.muted}`}>
        {s.local ? "Local" : "Remote"}
        {s.port !== undefined && ` · port ${s.port}`}
        {others.length > 0 && ` · also on ${others.join(", ")}`}
      </p>
    </li>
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
    const allUp = summary.up === summary.total;
    const stale = isError;
    body = (
      <div className="space-y-6">
        {stale && (
          <div role="alert" className={`flex flex-wrap items-center gap-3 rounded-lg px-4 py-3 text-sm ${status.danger}`}>
            <span>Couldn't refresh service status — showing the last known data from {new Date(dataUpdatedAt).toLocaleTimeString("en-GB")}</span>
            <Button variant="danger" size="sm" onClick={() => refetch()}>Retry</Button>
          </div>
        )}
        <div className={`space-y-6 ${stale ? "opacity-60" : ""}`} data-stale={stale || undefined}>
        <p className={`${type.body} ${text.secondary}`} aria-live="polite">
          <span className={`mr-2 inline-block h-2.5 w-2.5 rounded-full align-baseline ${allUp ? "bg-green-500" : "bg-red-500"}`} aria-hidden="true" />
          <strong>{summary.up} of {summary.total} services available</strong>
          <span className={text.muted}>
            {" "}
            · {summary.groups.map((g) => `${g.node}: ${g.services.length - g.down}/${g.services.length}`).join(" · ")}
          </span>
        </p>
        {summary.groups.map((g) => (
          <section key={g.node} aria-label={g.node}>
            <div className="mb-2 flex flex-wrap items-center gap-3">
              <h3 className={`${type.body} font-semibold ${text.primary}`}>{g.node}</h3>
              <Signal available={g.down === 0} />
              {g.down > 0 && <span className={`${type.label} ${text.muted}`}>{g.down} of {g.services.length} down</span>}
            </div>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {g.services.map((s) => <ServiceCard key={`${g.node}/${s.key}`} s={s} node={g.node} />)}
            </ul>
          </section>
        ))}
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
