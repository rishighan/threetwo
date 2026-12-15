import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, PageHeader } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/PageHeader",
  component: PageHeader,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "The page's `h1`: `text-2xl sm:text-3xl`, bold, slate-900 (white in dark mode), with an optional subtitle and right-aligned actions.",
      useWhen: ["Exactly once at the top of every page, with the page's name as `title`.", "Page-level actions (Reload, Add) go in `actions`."],
      dont: [
        "Don't write your own `<h1 className=\"text-2xl ...\">`.",
        "Don't use more than one PageHeader per page; sections use SectionHeading.",
        "Don't put form buttons (Save) in the header; they belong to their group.",
      ],
      notes: "Whether the header is a band or bandless is a pending owner decision (see Design System / Decisions).",
    }),
  ),
  args: { title: "Settings", subtitle: "Configure how ThreeTwo! finds, imports and fetches your comics." },
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const WithActions: Story = {
  args: { actions: <Button variant="secondary" icon="icon-[solar--refresh-bold-duotone]">Reload</Button> },
};
