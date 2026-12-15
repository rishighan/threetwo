import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, PageHeader, SectionHeading } from "../../../primitives";
import { patternMeta } from "./patternMeta";

const meta: Meta = {
  title: "Patterns/Page header and section headings",
  tags: ["patterns", "autodocs"],
  ...patternMeta({
    intro: "The heading outline of a page: one PageHeader (`h1`) with a subtitle and page-level actions, then SectionHeadings (`h2`) for sections and `h3` or eyebrow labels inside them.",
    useWhen: [
      "Every page starts with PageHeader; sections under it use SectionHeading `level={2}`.",
      "Section-level actions (Add, Reload) go in the heading's `actions`, so they stay beside the title.",
      "An eyebrow groups related items inside a section (nav groups, field groups).",
    ],
    dont: [
      "Don't hand-style headings, and don't use a second `h1`.",
      "Don't skip from `h1` to `h3`.",
      "Don't use the page header band yet: band vs bandless is a pending owner decision (the approved PageHeader is bandless).",
    ],
  }),
};
export default meta;
type Story = StoryObj;

export const InContext: Story = {
  name: "A page outline",
  render: () => (
    <div className="max-w-3xl">
      <PageHeader title="Import" subtitle="Bring comics from your library folder into ThreeTwo!" actions={<Button icon="icon-[solar--refresh-bold-duotone]" variant="secondary">Rescan</Button>} />
      <SectionHeading rule actions={<Button size="sm" variant="ghost">Clear</Button>}>Past imports</SectionHeading>
      <p className="mb-6 text-sm text-slate-600 dark:text-slate-300">Table or list content goes here.</p>
      <SectionHeading>Service statuses</SectionHeading>
      <SectionHeading level={3}>threetwo-core-service</SectionHeading>
      <SectionHeading variant="eyebrow">Library</SectionHeading>
    </div>
  ),
};
