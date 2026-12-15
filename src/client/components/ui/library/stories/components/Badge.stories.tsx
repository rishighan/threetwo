import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Badge } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/Badge",
  component: Badge,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "A rounded-rectangle (`rounded-md`) chip that carries a Solar bold-duotone glyph: metadata, categories, counts. Tones neutral/info/success/warning/danger; `soft` (default) or `solid`; optional trailing `count`. Icon-only badges require `label`.",
      useWhen: [
        "Metadata chips: issue number (`hashtag`, `glyph=\"sm\"`), file type, size, pages, uncompressed.",
        "Labels with a glyph, e.g. the env-var source badge on a settings field (`size=\"sm\"`).",
        "`size=\"sm\"` in dense table cells and field headers; the roomy `md` default elsewhere.",
        "`glyph=\"sm\"` for glyphs that fill their box (`#`) so they do not look oversized.",
      ],
      dont: [
        "Never use a Badge for a status (connected, failed, downloading): that is a Pill.",
        "Don't build a badge without a glyph unless the text is a plain count; no glyph at all is a Pill's job only when it is a status.",
        "Don't pass a non-bold-duotone icon; don't colour a badge with a raw `bg-*` class.",
        "Don't use `<span className=\"tag\">`; those are a pending follow-up and are not approved.",
      ],
      notes: "Soft tones come from `foundations.statusSoft` (shared with Pill). In dark mode the fills are lightened and the neutral is `slate-400` with `slate-900` text so it stays visible on slate-500 cards.",
    }),
  ),
  argTypes: {
    tone: { control: "select", options: ["neutral", "info", "success", "warning", "danger"] },
    emphasis: { control: "inline-radio", options: ["soft", "solid"] },
    size: { control: "inline-radio", options: ["md", "sm"] },
    glyph: { control: "inline-radio", options: [undefined, "sm"] },
    icon: { control: "text" },
    count: { control: "text" },
  },
  args: { children: "cbz", icon: "icon-[solar--file-bold-duotone]", tone: "neutral", emphasis: "soft", size: "md" },
} as Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof Badge>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {(["neutral", "info", "success", "warning", "danger"] as const).map((t) => (
        <Badge key={t} tone={t} icon="icon-[solar--tag-bold-duotone]">{t}</Badge>
      ))}
    </div>
  ),
};

export const SoftAndSolid: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge icon="icon-[solar--book-2-bold-duotone]" count={12}>Issues</Badge>
      <Badge emphasis="solid" tone="info" icon="icon-[solar--book-2-bold-duotone]" count={12}>Issues</Badge>
    </div>
  ),
};

export const SizesAndGlyph: Story = {
  name: "Sizes and glyph size",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge icon="icon-[solar--file-bold-duotone]">md (roomy)</Badge>
      <Badge size="sm" icon="icon-[solar--file-bold-duotone]">sm (compact)</Badge>
      <Badge icon="icon-[solar--hashtag-bold-duotone]" glyph="sm">143</Badge>
      <Badge size="sm" tone="warning" icon="icon-[solar--key-bold-duotone]">COMICVINE_API_KEY</Badge>
      <Badge icon="icon-[solar--bookmark-bold-duotone]" label="Bookmarked" />
    </div>
  ),
};
