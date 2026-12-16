import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Icon } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/Icon",
  component: Icon,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "Solar **bold-duotone** is the house icon style (`icon-[solar--<name>-bold-duotone]`), EXCEPT arrows and chevrons: arrows are linear (`icon-[solar--alt-arrow-down-linear]`). Sizes `sm`/`md`/`lg` = 16/20/24px, plus `inline` (18px, baseline-aligned) for a glyph inside a line of text and `xl` (40px) for placeholder glyphs. Decorative (`aria-hidden`) unless given a `label`.",
      useWhen: [
        "Any glyph: pass the FULL literal Iconify class so Tailwind generates it.",
        "`size=\"inline\"` inside a line of text (the link arrow).",
        "`size=\"xl\"` for a placeholder glyph standing in for missing content (the Carda missing-file overlay).",
        "`label` only when the icon alone carries the meaning.",
      ],
      dont: [
        "Don't use -outline, -bold, or -broken variants, or another icon set. A non-arrow glyph is never -linear.",
        "Don't use a bold-duotone, outline or filled-triangle arrow or chevron: arrows are linear (the guard test checks the name pattern `arrow` / `chevron` / `sort`, no per-glyph allow-list).",
        "Don't build the class from a name (`icon-[solar--${name}]`): Tailwind will not see it.",
        "Don't wrap an Icon in a sized `<span>`; size it with `size`.",
        "Don't use `xl` for ordinary glyphs in buttons, rows or badges; it is for placeholders only.",
      ],
    }),
  ),
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg", "inline", "xl"] }, icon: { control: "text" }, label: { control: "text" } },
  args: { icon: "icon-[solar--settings-bold-duotone]", size: "md" },
} satisfies Meta<typeof Icon>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Icon icon="icon-[solar--settings-bold-duotone]" size="sm" />
      <Icon icon="icon-[solar--settings-bold-duotone]" size="md" />
      <Icon icon="icon-[solar--settings-bold-duotone]" size="lg" />
      <Icon icon="icon-[solar--settings-bold-duotone]" size="inline" />
      <Icon icon="icon-[solar--settings-bold-duotone]" size="xl" />
    </div>
  ),
};

export const HouseStyle: Story = {
  name: "House style (bold-duotone)",
  render: () => (
    <div className="flex items-center gap-4">
      <Icon icon="icon-[solar--book-2-bold-duotone]" />
      <Icon icon="icon-[solar--bell-bold-duotone]" />
      <Icon icon="icon-[solar--download-minimalistic-bold-duotone]" />
      <Icon icon="icon-[solar--danger-triangle-bold-duotone]" />
      <Icon icon="icon-[solar--check-circle-bold-duotone]" label="Matched" className="text-green-600" />
    </div>
  ),
};

export const Exceptions: Story = {
  name: "Arrows are linear",
  render: () => (
    <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
      <p>
        Link arrow: <a href="#x" className="underline">Open on ComicVine <Icon icon="icon-[solar--arrow-right-up-linear]" size="inline" /></a>
      </p>
      <p className="flex items-center gap-2">
        Pager arrows: <Icon icon="icon-[solar--arrow-left-linear]" /> <Icon icon="icon-[solar--arrow-right-linear]" />
      </p>
      <p className="flex items-center gap-2">
        Chevrons (Select, disclosures): <Icon icon="icon-[solar--alt-arrow-down-linear]" /> <Icon icon="icon-[solar--alt-arrow-right-linear]" />
      </p>
    </div>
  ),
};
