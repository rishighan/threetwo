import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, SectionHeading } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/SectionHeading",
  component: SectionHeading,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "Section titles (`h2` `text-xl`, `h3` `text-lg`, or `size=\"sm\"` 16px `text-base`, semibold slate) or the small uppercase `eyebrow` label, with an optional hairline `rule` and `actions`.",
      useWhen: ["Naming a section under the PageHeader (`level={2}`), or a sub-section (`level={3}`).", "`eyebrow` to label a group of related items (nav groups, field groups).", "`rule` when the heading introduces a long list or table."],
      dont: [
        "Don't skip levels for visual size; choose the level for the outline, the look follows it.",
        "Don't hand-style `h2`/`h3` with `text-xl font-semibold`.",
        "Don't use an eyebrow as the only heading of a page.",
      ],
    }),
  ),
  argTypes: { size: { control: "inline-radio", options: [undefined, "sm"] }, level: { control: "inline-radio", options: [2, 3] }, variant: { control: "inline-radio", options: ["title", "eyebrow"] }, rule: { control: "boolean" } },
  args: { children: "Service statuses", level: 2, variant: "title", rule: false },
} satisfies Meta<typeof SectionHeading>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const Variants: Story = {
  render: () => (
    <div className="max-w-xl">
      <SectionHeading>Section title (h2)</SectionHeading>
      <SectionHeading level={3}>Sub-section (h3)</SectionHeading>
      <SectionHeading variant="eyebrow">Eyebrow</SectionHeading>
      <SectionHeading rule actions={<Button size="sm" variant="ghost">Action</Button>}>With rule and actions</SectionHeading>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="max-w-xl">
      <SectionHeading>h2, text-xl (20px)</SectionHeading>
      <SectionHeading level={3}>h3, text-lg (18px)</SectionHeading>
      <SectionHeading level={3} size="sm">size="sm", text-base (16px): compact section / group heading</SectionHeading>
      <SectionHeading variant="eyebrow">Eyebrow, text-xs</SectionHeading>
    </div>
  ),
};
