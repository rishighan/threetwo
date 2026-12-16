import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, IconButton } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/Button",
  component: Button,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "The one button. Variants `primary` (green), `secondary`, `danger` (red) and `ghost`; sizes `sm` and `md`; optional leading `icon`; `loading` state. `IconButton` is the icon-only form and requires a `label`; an arrow or chevron glyph on it (or on a Button) is the `-linear` style.",
      useWhen: [
        "`primary` for the single main action of a region (Save, Search); `secondary` for the other actions beside it.",
        "`danger` for destructive actions (Delete, Force Re-Import).",
        "`ghost` for quiet inline actions (Reset, Reload, table-row actions).",
        "`loading` while the action runs: it shows the approved Spinner, sets `aria-busy` and disables the button.",
      ],
      dont: [
        "Don't hand-roll a button with `<button className=\"bg-green-200 ...\">`; use Button.",
        "Don't put two `primary` buttons in the same region.",
        "Don't use a button for navigation; use a link.",
        "Don't pass a non-bold-duotone icon class (the guard test fails the build).",
        "Don't make an icon-only button without a `label`.",
      ],
    }),
  ),
  argTypes: {
    variant: { control: "select", options: ["primary", "secondary", "danger", "ghost"] },
    size: { control: "inline-radio", options: ["sm", "md"] },
    loading: { control: "boolean" },
    disabled: { control: "boolean" },
    icon: { control: "text" },
  },
  args: { children: "Save changes", variant: "primary", size: "md" },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="ghost">Ghost</Button>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
    </div>
  ),
};

export const WithIconAndLoading: Story = {
  name: "With icon, loading, disabled",
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <Button icon="icon-[solar--diskette-bold-duotone]">Save</Button>
      <Button loading>Saving</Button>
      <Button disabled>Disabled</Button>
    </div>
  ),
};

export const IconOnly: Story = {
  name: "IconButton (needs a label)",
  render: () => (
    <div className="flex items-center gap-3">
      <IconButton icon="icon-[solar--close-circle-bold-duotone]" label="Close" />
      <IconButton icon="icon-[solar--trash-bin-trash-bold-duotone]" label="Delete" />
      <IconButton icon="icon-[solar--alt-arrow-down-linear]" label="Expand" />
      <IconButton icon="icon-[solar--close-circle-bold-duotone]" label="Dismiss" size="md" />
    </div>
  ),
};
