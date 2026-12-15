import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { PublisherLogo } from "../proposed/PublisherLogo";
import { PUBLISHERS, normalisePublisherName, resolvePublisher } from "../proposed/publishers/publisherMap";
import { proposedParameters } from "./ProposedKit";

const sorted = [...PUBLISHERS];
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

const meta: Meta<{ name: string }> = { title: "Proposed/Publisher logos", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj<{ name: string }>;

export const Gallery: Story = {
  render: () => (
    <div className="font-sans text-slate-900 dark:text-slate-100">
      <p className="mb-4 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
        Publisher names mapped to monochrome SVG logos (<code>currentColor</code>, so they follow the theme).{" "}
        {withLogo.length} of {PUBLISHERS.length} publishers have a logo; {withoutLogo.length} have none yet. Marks with lettering cut out of a solid
        block are shown on a plate.
      </p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {withLogo.map((p) => (
          <li key={p.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <div className="mb-3 grid grid-cols-2 gap-2">
              <Tile tone="light">
                <PublisherLogo name={p.name} size="lg" decorative plate={p.logo!.knockout} />
              </Tile>
              <Tile tone="dark">
                <PublisherLogo name={p.name} size="lg" decorative plate={p.logo!.knockout} />
              </Tile>
            </div>
            <h3 className="text-base font-semibold">{p.name}</h3>
            <p className="mt-1 text-xs">Aliases: {p.aliases.join(", ")}</p>
            <p className="mt-1 text-xs">
              Source:{" "}
              <a className="underline" href={p.source!.url} target="_blank" rel="noreferrer">
                {p.source!.url.replace("https://", "")}
              </a>
            </p>
            <p className="mt-1 text-xs">
              Licence: {p.source!.licence}. Fetched {p.source!.fetched}.
            </p>
            {p.source!.note && <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{p.source!.note}</p>}
          </li>
        ))}
      </ul>

      <h2 className="mb-2 mt-8 text-xl font-semibold">No logo yet ({withoutLogo.length})</h2>
      <ul className="list-disc pl-5 text-sm">
        {withoutLogo.map((p) => (
          <li key={p.id}>
            <span className="font-semibold">{p.name}</span>
            <span className="text-slate-600 dark:text-slate-300">: {p.missingReason}</span>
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
