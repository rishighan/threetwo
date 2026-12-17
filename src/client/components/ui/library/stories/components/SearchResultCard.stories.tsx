import type { Meta, StoryObj } from "@storybook/react";
import React, { ReactNode } from "react";
import { SearchResultCard, type SearchResultCardProps } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof SearchResultCard> = {
  title: "Components/SearchResultCard",
  component: SearchResultCard,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro:
        "One search hit on the surface ladder: cover, title, issue number and year, the publisher logo alone, a kind Badge (Issue / Trade / Series), source logos alone (one per merged source), a status Pill and one action. Owned reads \"In library\" with nothing clickable; wanted reads \"Wanted\" with a ghost \"Remove from wanted\" when `onUnmarkWanted` is given (no action without it); otherwise the green primary \"Mark wanted\" (a series adds \"All issues, including new ones\"). `marking` shows the Button Spinner; `loading` renders a Skeleton card. No data fetching: the page passes the hit's fields and handlers.",
      useWhen: ["A search lists hits that can be marked wanted (issues, trades, series), in a responsive grid."],
      dont: [
        "Don't use it for items already in the library grid (use the library card).",
        "Don't add chips, plates or tiles around the publisher or source logos.",
        "Don't put a second primary action on the card.",
      ],
    }),
  ),
};
export default meta;
type Story = StoryObj<typeof SearchResultCard>;

const cover = (hue: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="${hue}"/><rect x="20" y="20" width="160" height="60" fill="#0f172a" opacity=".35"/></svg>`,
  )}`;

const base: SearchResultCardProps = {
  kind: "issue", title: "Batman: The Long Halloween", issueNumber: "1", year: 1996, publisher: "DC Comics",
  sources: ["comicvine"], image: cover("#64748b"),
};
const Slot = ({ children }: { children: ReactNode }) => <div className="w-56">{children}</div>;
const Card = (p: Partial<SearchResultCardProps>) => <Slot><SearchResultCard {...base} {...p} /></Slot>;

const six: Partial<SearchResultCardProps>[] = [
  {},
  { kind: "trade", title: "Saga Vol. 1", issueNumber: null, year: 2014, publisher: "Image Comics", sources: ["comicvine", "metron"], image: cover("#475569") },
  { kind: "series", title: "Ultimate Spider-Man", issueNumber: null, year: 2000, publisher: "Marvel Comics", image: cover("#94a3b8") },
  { owned: true, title: "Hellboy: Seed of Destruction", issueNumber: "1", year: 1994, publisher: "Dark Horse Comics", sources: ["gcd"], image: cover("#334155") },
  { wanted: true, onUnmarkWanted: () => {}, title: "Monstress", issueNumber: "5", year: 2016, publisher: "Image Comics", image: cover("#6b7280") },
  { title: "Batman", issueNumber: "12", year: 2012, possibleMatch: ["metron:812"], sources: ["comicvine", "metron"], image: null },
];

const Grid = ({ dark }: { dark?: boolean }) => (
  <div className={dark ? "dark" : undefined}>
    <div className="grid grid-cols-3 gap-4 bg-white p-4 dark:bg-slate-600">
      {six.map((p, i) => (
        <SearchResultCard key={i} {...base} {...p} />
      ))}
    </div>
  </div>
);

export const Issue: Story = { render: () => <Card /> };
export const Trade: Story = { render: () => <Card kind="trade" title="Saga Vol. 1" issueNumber={null} year={2014} publisher="Image Comics" image={cover("#475569")} /> };
export const Series: Story = { render: () => <Card kind="series" title="Ultimate Spider-Man" issueNumber={null} year={2000} publisher="Marvel Comics" /> };
export const Owned: Story = { render: () => <Card owned /> };
export const Wanted: Story = { render: () => <Card wanted onUnmarkWanted={() => {}} /> };
export const WantedNoRemove: Story = { name: "Wanted (no remove action)", render: () => <Card wanted /> };
export const PossibleMatch: Story = { name: "Possible match", render: () => <Card possibleMatch={["metron:812"]} sources={["comicvine"]} /> };
export const Marking: Story = { render: () => <Card marking /> };
export const Loading: Story = { render: () => <Card loading /> };
export const LongTitle: Story = {
  name: "Long title wrap",
  render: () => <Card title="Absolute Batman and the Unbelievably Extraordinary League of Interdimensional Detectives, Special Annual Edition" issueNumber="112" />,
};
export const NoCover: Story = { name: "No cover", render: () => <Card image={null} /> };
export const MergedTwoSources: Story = { name: "Merged two sources", render: () => <Card sources={["comicvine", "metron"]} /> };
export const GridLight: Story = { name: "Grid of 6 (light)", render: () => <Grid /> };
export const GridDark: Story = { name: "Grid of 6 (dark)", render: () => <Grid dark /> };
