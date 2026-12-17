import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, EmptyState } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "A quiet centred block with a dashed border for a list or area with nothing to show: a title, an optional message, an optional Solar bold-duotone icon and an optional action.",
      useWhen: ["A search, list or panel has no results, or has not been used yet (\"type to search\").", "There is a clear next step: pass it as `action`."],
      dont: [
        "Don't use it for errors: use Alert.",
        "Don't use it inline inside a table cell or a small chip: it is a block.",
        "Don't add a second button; one `action` at most.",
      ],
    }),
  ),
  args: { title: "No downloads yet" },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const WithMessageAndIcon: Story = {
  name: "Message and icon",
  args: { message: "Search a hub or indexer to start one.", icon: "icon-[solar--download-minimalistic-bold-duotone]" },
};
export const WithAction: Story = {
  name: "With action",
  args: {
    message: "Search a hub or indexer to start one.",
    icon: "icon-[solar--download-minimalistic-bold-duotone]",
    action: <Button variant="primary">Search</Button>,
  },
};
export const TitleOnly: Story = { name: "Title only", args: { title: "No matches found" } };
export const Dark: Story = {
  render: (args) => (
    <div className="dark bg-slate-800 p-4">
      <EmptyState {...args} message="Search a hub or indexer to start one." icon="icon-[solar--download-minimalistic-bold-duotone]" />
    </div>
  ),
};
