import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import Card, { CardRow } from "../../../data-display/Carda";
import { Badge, Button, PublisherLogo, SourceMark } from "../../../primitives";
import { patternMeta } from "./patternMeta";

const meta: Meta = {
  title: "Patterns/Card rows",
  tags: ["patterns", "proposed", "autodocs"],
  ...patternMeta({
    intro:
      "PROPOSED (2026-12-17, awaiting the owner). One spacing rhythm for the rows under a `vertical-2` card's cover, on every page (Dashboard RecentlyImported, Wanted, Pull list, Volumes; Search). Title `px-3 pt-3 mb-2`; rows 8px apart (`gap-2`), items in a row 4px apart (`gap-1`), 12px (`pb-3`) under the last row, 12px at the sides. Carda applies it (`cardRows`); a site wraps each row in `CardRow`.",
    useWhen: [
      "Every line of metadata or actions under a card's title is one `CardRow`.",
      "`className` on a CardRow only for alignment (`justify-end`, `justify-between`), text size or colour.",
      "No title prop (a series card whose title is a link row): the body adds the title's `pt-3`.",
    ],
    dont: [
      "Don't add margins, padding or gaps to a row or its wrapper (`mt-2`, `pb-3`, `my-1`, `gap-2`): a guard test fails.",
      "Don't wrap rows in an extra padded `div`.",
    ],
  }),
};
export default meta;
type Story = StoryObj;

const cover = (hue: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="${hue}"/><rect x="20" y="20" width="160" height="60" fill="#0f172a" opacity=".35"/></svg>`,
  )}`;
const STACK = ["w-11/12 opacity-75", "w-10/12 opacity-50", "w-9/12 opacity-25"];

const Cards = () => (
  <div className="grid grid-cols-4 items-start gap-4">
    <div>
      <p className="mb-2 text-xs">Issue card</p>
      <Card orientation="vertical-2" imageUrl={cover("#64748b")} title="The Long Halloween" hasDetails cardState="scraped">
        <CardRow className="text-sm">
          <Badge icon="icon-[solar--hashtag-bold-duotone]" glyph="sm">1</Badge>
          <Badge icon="icon-[solar--file-bold-duotone]">cbz</Badge>
        </CardRow>
        <CardRow>
          <SourceMark source="comicvine" size="xs" colorClassName="text-slate-900" />
        </CardRow>
      </Card>
    </div>
    <div>
      <p className="mb-2 text-xs">Series (stacked) card</p>
      <Card orientation="vertical-2" imageUrl={cover("#94a3b8")} hasDetails>
        <CardRow className="text-sm"><a href="#">Ultimate Spider-Man</a></CardRow>
        <CardRow><Badge icon="icon-[solar--documents-minimalistic-bold-duotone]">133 issues</Badge></CardRow>
      </Card>
      {STACK.map((c) => <div key={c} aria-hidden="true" className={`mx-auto h-2 rounded-b bg-slate-900 ${c}`} />)}
    </div>
    <div>
      <p className="mb-2 text-xs">Card with an action row</p>
      <Card orientation="vertical-2" imageUrl={cover("#475569")} title="Saga (2012)" hasDetails>
        <CardRow className="text-sm"><PublisherLogo name="Image Comics" size="sm" decorative colorClassName="text-slate-900" /></CardRow>
        <CardRow className="justify-between">
          <SourceMark source="comicvine" size="xs" colorClassName="text-slate-900" />
          <Button variant="primary" size="sm" icon="icon-[solar--add-circle-outline]">Mark wanted</Button>
        </CardRow>
      </Card>
    </div>
    <div>
      <p className="mb-2 text-xs">Badges only</p>
      <Card orientation="vertical-2" imageUrl={cover("#334155")} title="Monstress" hasDetails cardState="wanted">
        <CardRow><Badge icon="icon-[solar--book-2-bold-duotone]">One-shot</Badge></CardRow>
      </Card>
    </div>
  </div>
);

const Themed = ({ dark }: { dark?: boolean }) => (
  <div className={dark ? "dark" : undefined}>
    <div className="bg-white p-4 text-slate-900 dark:bg-slate-600 dark:text-white"><Cards /></div>
  </div>
);

export const Light: Story = { render: () => <Themed /> };
export const Dark: Story = { render: () => <Themed dark /> };
