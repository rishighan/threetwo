import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Badge } from "../../../primitives";
import { patternMeta } from "./patternMeta";

const meta: Meta = {
  title: "Patterns/Metadata chips",
  tags: ["patterns", "autodocs"],
  ...patternMeta({
    intro: "The row of Badges on a comic card or detail view. The glyphs and props below are exactly what the app uses (Dashboard RecentlyImported, MetadataPanel, Library, MatchResultCard).",
    useWhen: [
      "Issue number: `hashtag` glyph with `glyph=\"sm\"` (the `#` fills its box).",
      "File type: `file` glyph and the extension. Size: `database` glyph with the pretty-printed size. Pages: `notebook-minimalistic` glyph.",
      "Flags with no text, e.g. Uncompressed: an icon-only `bookmark` Badge with a `label`.",
      "`size=\"sm\"` when the chips sit in a dense table cell.",
    ],
    dont: [
      "Don't use Badges for statuses (Imported, Missing, Failed): use a Pill.",
      "Don't use a Badge without a glyph, or the old `className=\"tag\"` spans.",
      "Don't put text in an icon-only badge or forget its `label`.",
      "Don't hand-pick colours: leave `tone` at its default unless the meaning is a status-like count (success/danger).",
    ],
  }),
};
export default meta;
type Story = StoryObj;

export const ComicChips: Story = {
  name: "Issue number, file type, size, pages, uncompressed",
  render: () => (
    <div className="flex flex-row flex-wrap gap-1 text-sm sm:gap-2">
      <Badge icon="icon-[solar--hashtag-bold-duotone]" glyph="sm">143</Badge>
      <Badge icon="icon-[solar--file-bold-duotone]">cbz</Badge>
      <Badge icon="icon-[solar--database-bold-duotone]">42.7 MB</Badge>
      <Badge icon="icon-[solar--notebook-minimalistic-bold-duotone]">Pages: 32</Badge>
      <Badge icon="icon-[solar--bookmark-bold-duotone]" label="Uncompressed archive" />
    </div>
  ),
};

export const DenseCell: Story = {
  name: "Compact (size sm) in a table cell",
  render: () => (
    <div className="flex gap-1">
      <Badge size="sm" tone="success" icon="icon-[solar--check-circle-bold-duotone]">24</Badge>
      <Badge size="sm" tone="danger" icon="icon-[solar--close-circle-bold-duotone]">2</Badge>
    </div>
  ),
};
