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
      intro: "Solar **bold-duotone** is the one house icon style: every class is `icon-[solar--<name>-bold-duotone]`. Sizes `sm`/`md`/`lg` = 16/20/24px, plus `inline` (18px, baseline-aligned) for a glyph inside a line of text. Decorative (`aria-hidden`) unless given a `label`.",
      useWhen: [
        "Any glyph: pass the FULL literal Iconify class so Tailwind generates it.",
        "`size=\"inline\"` inside a line of text (the link arrow).",
        "`label` only when the icon alone carries the meaning.",
      ],
      dont: [
        "Don't use -outline, -bold, -linear or -broken variants, or another icon set.",
        "Only a few exceptions exist (allow-listed in the guard test): the external-link arrow `solar--arrow-right-up-outline`, the pager arrows `solar--arrow-left-linear` / `solar--arrow-right-linear`, the Match panel disclosure chevron and the reconciler column-header Use all arrow `solar--arrow-down-linear`. Do not add more.",
        "Don't build the class from a name (`icon-[solar--${name}]`): Tailwind will not see it.",
        "Don't wrap an Icon in a sized `<span>`; size it with `size`.",
        "Don't use an `xl` size; there is none.",
      ],
    }),
  ),
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg", "inline"] }, icon: { control: "text" }, label: { control: "text" } },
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
  name: "The two allow-listed exceptions",
  render: () => (
    <div className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
      <p>
        Link arrow: <a href="#x" className="underline">Open on ComicVine <Icon icon="icon-[solar--arrow-right-up-outline]" size="inline" /></a>
      </p>
      <p className="flex items-center gap-2">
        Pager arrows: <Icon icon="icon-[solar--arrow-left-linear]" /> <Icon icon="icon-[solar--arrow-right-linear]" />
      </p>
    </div>
  ),
};
