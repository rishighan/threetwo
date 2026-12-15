import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { PublisherLogo } from "../proposed/PublisherLogo";
import { LIBRARY_SNAPSHOT, PUBLISHERS, normalisePublisherName, resolvePublisher } from "../proposed/publishers/publisherMap";
import { auditParameters } from "./AuditKit";

const Banner = () => (
  <div role="note" className="mb-4 rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
    <strong>Proposed, not approved.</strong> A mapping of publisher names to monochrome SVG logos (<code>currentColor</code>, so they follow the
    theme). It is not used by any app page. The owner reviews it here; nothing is built from it until a row is added to APPROVED.md.
  </div>
);

const libraryCount = (id: string) =>
  LIBRARY_SNAPSHOT.names.filter((n) => resolvePublisher(n.raw)?.id === id).reduce((sum, n) => sum + n.count, 0);

/** Library publishers first, then the rest in map order. */
const sorted = [...PUBLISHERS].sort((a, b) => libraryCount(b.id) - libraryCount(a.id));
const withLogo = sorted.filter((p) => p.logo);
const withoutLogo = sorted.filter((p) => !p.logo);

const Tile = ({ tone, children }: { tone: "light" | "dark"; children: React.ReactNode }) => (
  <div
    className={`flex h-16 items-center justify-center rounded-md border px-3 ${
      tone === "light" ? "border-slate-200 bg-white text-slate-900" : "border-slate-700 bg-slate-800 text-slate-100"
    }`}
  >
    {children}
  </div>
);

const meta: Meta<{ name: string }> = {
  title: "Proposed/Publisher logos",
  tags: ["proposed"],
  parameters: auditParameters,
  decorators: [
    (Story) => (
      <>
        <Banner />
        <Story />
      </>
    ),
  ],
};
export default meta;
type Story = StoryObj<{ name: string }>;

export const Gallery: Story = {
  render: () => (
    <div className="font-sans text-slate-900 dark:text-slate-100">
      <p className="mb-4 max-w-3xl text-sm">
        {withLogo.length} of {PUBLISHERS.length} publishers have a logo. Library snapshot {LIBRARY_SNAPSHOT.date}: {LIBRARY_SNAPSHOT.totalComics} comics,{" "}
        {LIBRARY_SNAPSHOT.withoutPublisher} without any publisher in their metadata. Counts below are comics whose metadata names the publisher.
      </p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {withLogo.map((p) => (
          <li key={p.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <div className="mb-3 grid grid-cols-2 gap-2">
              <Tile tone="light">
                <PublisherLogo name={p.name} size="lg" decorative />
              </Tile>
              <Tile tone="dark">
                <PublisherLogo name={p.name} size="lg" decorative />
              </Tile>
            </div>
            <div className="mb-2 flex items-center gap-3">
              <PublisherLogo name={p.name} size="sm" decorative />
              <PublisherLogo name={p.name} size="md" decorative />
              <PublisherLogo name={p.name} size="lg" decorative />
              <span className="text-xs text-slate-500 dark:text-slate-400">sm / md / lg</span>
            </div>
            <h3 className="text-base font-semibold">{p.name}</h3>
            <p className="font-hasklig text-xs text-slate-500 dark:text-slate-400">
              {p.id} - {libraryCount(p.id)} in library
            </p>
            <p className="mt-1 text-xs">Aliases: {p.aliases.join(", ")}</p>
            <p className="mt-1 text-xs">
              Source:{" "}
              <a className="underline" href={p.source!.url} target="_blank" rel="noreferrer">
                {p.source!.url.replace("https://", "")}
              </a>
            </p>
            <p className="text-xs">Licence: {p.source!.licence}. Fetched {p.source!.fetched}.</p>
            {p.source!.note && <p className="text-xs text-slate-500 dark:text-slate-400">{p.source!.note}</p>}
          </li>
        ))}
      </ul>

      <h2 className="mb-2 mt-8 text-xl font-semibold">No logo yet</h2>
      <p className="mb-3 max-w-3xl text-sm">These render as the publisher name in text. Each needs a clean public-domain or CC0 monochrome SVG.</p>
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {withoutLogo.map((p) => (
          <li key={p.id} className="rounded-lg border border-dashed border-slate-300 p-3 dark:border-slate-600">
            <div className="mb-2 grid grid-cols-2 gap-2">
              <Tile tone="light">
                <PublisherLogo name={p.name} />
              </Tile>
              <Tile tone="dark">
                <PublisherLogo name={p.name} />
              </Tile>
            </div>
            <h3 className="text-sm font-semibold">
              {p.name} <span className="font-hasklig text-xs font-normal text-slate-500 dark:text-slate-400">{p.id} - {libraryCount(p.id)} in library</span>
            </h3>
            <p className="text-xs">Aliases: {p.aliases.join(", ")}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{p.missingReason}</p>
          </li>
        ))}
      </ul>
    </div>
  ),
};

export const Resolve: Story = {
  name: "Resolve (playground)",
  args: { name: "Marvel Comics, Inc." },
  argTypes: { name: { name: "Publisher name", control: "text" } },
  render: ({ name }) => {
    const entry = resolvePublisher(name);
    return (
      <div className="max-w-xl font-sans text-slate-900 dark:text-slate-100">
        <p className="mb-3 text-sm">Type any publisher name in the Controls panel. Case, punctuation, spacing and a trailing Comics / Inc. / LLC are ignored.</p>
        <dl className="mb-4 grid grid-cols-[8rem_1fr] gap-y-1 text-sm">
          <dt className="text-slate-500 dark:text-slate-400">Match key</dt>
          <dd className="font-hasklig">{normalisePublisherName(name) || "(empty)"}</dd>
          <dt className="text-slate-500 dark:text-slate-400">Resolved id</dt>
          <dd className="font-hasklig">{entry ? entry.id : "no match"}</dd>
          <dt className="text-slate-500 dark:text-slate-400">Canonical name</dt>
          <dd>{entry?.name ?? "-"}</dd>
          <dt className="text-slate-500 dark:text-slate-400">Logo</dt>
          <dd>{entry ? (entry.logo ? entry.logo.file : "No logo yet") : "-"}</dd>
        </dl>
        <div className="grid grid-cols-2 gap-2">
          <Tile tone="light">
            <PublisherLogo name={name} size="lg" />
          </Tile>
          <Tile tone="dark">
            <PublisherLogo name={name} size="lg" />
          </Tile>
        </div>
      </div>
    );
  },
};
