import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { PublisherLogo, resolvePublisher } from "../../../primitives";
import { PUBLISHERS, normalisePublisherName } from "../../../primitives/publishers/publisherMap";
import { approvedMeta, usage } from "../DocsText";

const sorted = [...PUBLISHERS];
const withLogo = sorted.filter((p) => p.logo);
const withoutLogo = sorted.filter((p) => !p.logo);
const rasterCount = withLogo.filter((p) => p.source?.derivedFromRaster).length;

/** Demo surface that matches a real one: light = slate-200 comic card, dark = slate-500 comic card. The logo sits on it with no background of its own. */
const Tile = ({ tone, children }: { tone: "light" | "dark"; children: React.ReactElement<{ colorClassName?: string }> }) => (
  <div
    className={`flex h-16 items-center justify-center rounded-md px-3 ${tone === "light" ? "bg-slate-200" : "bg-slate-500"}`}
  >
    {React.cloneElement(children, { colorClassName: tone === "light" ? "text-slate-900" : "text-white" })}
  </div>
);

const meta: Meta<{ name: string }> = {
  title: "Components/Publisher logo",
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro:
        "A monochrome publisher mark resolved from any free-form publisher name (`PublisherLogo name=\"DC Comics\"`). The SVG is drawn through a CSS mask in `currentColor`, so it follows the text colour in light and dark. Sizes sm/md/lg = 16/20/24px high, width from the mark's aspect, capped at `max-w-24`.",
      useWhen: [
        "Wherever the app shows a publisher name: badges, card footers, table cells, detail headers. Keep the name reachable: the logo carries it as accessible name and `title` tooltip.",
        "Logo alone at every site, including a 'published by' line or a header (keep the lead-in words, replace only the name). The name is the accessible name and `title` tooltip; the plain-name text shows only when the publisher has no logo.",
        "The logo is a transparent silhouette: no plate, tile or background. Default colour `text-slate-900 dark:text-slate-100`; override with `colorClassName` (it replaces the default; `className` is layout only) only when the surface needs it (`dark:text-white` on the slate-500 comic cards, `text-slate-900` alone on the `bg-card-wanted` card, which is pale yellow in both themes).",
        "A logo too small to read renders as its name: a map entry with `minSize` (\"md\" or \"lg\", set from a real-size contact sheet) shows the plain name below that size. Marks that read at 16px have no flag. The gallery marks them 'text below md/lg'.",
        "`sm` in dense rows and badges, `md` in headers.",
      ],
      dont: [
        "Don't show a logo for a publisher typed into a search or filter input, or inside an editable form field.",
        "Don't hot-link a logo or paste an SVG inline; add the file to `src/client/assets/publishers` and an entry (with source and licence) to `publisherMap.ts`.",
        "Don't write the name next to the logo; don't hide it either: an unknown publisher falls back to the plain name text, so nothing disappears.",
        "Don't recolour a logo with a brand colour; it inherits the text colour.",
      ],
      notes: "Matching ignores case, punctuation and a trailing Comics/Inc./LLC; `resolvePublisher(name)` returns the map entry or null.",
    }),
  ),
};
export default meta;
type Story = StoryObj<{ name: string }>;

export const Gallery: Story = {
  render: () => (
    <div className="font-sans text-slate-900 dark:text-slate-100">
      <p className="mb-4 max-w-3xl text-sm text-slate-600 dark:text-slate-300">
        Publisher names mapped to monochrome SVG logos (<code>currentColor</code>, so they follow the theme).{" "}
        {withLogo.length} of {PUBLISHERS.length} publishers have a logo ({rasterCount} vectorised from a PNG, JPG or WebP); {withoutLogo.length} have none yet.
      </p>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {withLogo.map((p) => (
          <li key={p.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
            <div className="mb-3 grid grid-cols-2 gap-2">
              <Tile tone="light">
                <PublisherLogo name={p.name} size="lg" />
              </Tile>
              <Tile tone="dark">
                <PublisherLogo name={p.name} size="lg" />
              </Tile>
            </div>
            <div className="mb-3 grid grid-cols-2 gap-2">
              {(["light", "dark"] as const).map((tone) => (
                <div
                  key={tone}
                  className={`flex h-16 items-center justify-center rounded-md px-3 ${tone === "light" ? "bg-slate-200" : "bg-slate-500"}`}
                >
                  <span className="flex items-center gap-4">
                    {(["sm", "md"] as const).map((size) => (
                      <span key={size} className="flex flex-col items-center gap-1">
                        <PublisherLogo name={p.name} size={size} colorClassName={tone === "light" ? "text-slate-900" : "text-white"} />
                        <span className={`text-[10px] ${tone === "light" ? "text-slate-700" : "text-white"}`}>{size}</span>
                      </span>
                    ))}
                  </span>
                </div>
              ))}
            </div>
            <h3 className="text-base font-semibold">
              {p.name}
              {p.logo!.minSize && (
                <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 align-middle text-xs font-normal text-slate-700 dark:bg-slate-700 dark:text-slate-100">
                  text below {p.logo!.minSize}
                </span>
              )}
            </h3>
            <p className="mt-1 text-xs">Aliases: {p.aliases.join(", ")}</p>
            <p className="mt-1 text-xs">
              Source:{" "}
              <a className="underline" href={p.source!.url} target="_blank" rel="noreferrer">
                {p.source!.url.replace("https://", "")}
              </a>
            </p>
            <p className="mt-1 text-xs">
              Licence: {p.source!.licence}. Fetched {p.source!.fetched}.
              {p.source!.derivedFromRaster && " Vectorised from a raster logo."}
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
