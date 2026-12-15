import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Skeleton, Spinner } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/Spinner and Skeleton",
  component: Spinner,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "`Spinner` is the loading indicator (`role=\"status\"`, label announced to screen readers, sizes sm/md/lg). `Skeleton` is a decorative placeholder block for content that is about to appear.",
      useWhen: [
        "Spinner: an action or panel is loading and there is nothing to show yet (Button `loading` uses it).",
        "Skeleton: the layout of the loading content is known (cards, rows); pair it with a Spinner or `aria-busy` on the region.",
      ],
      dont: [
        "Don't use `react-loader-spinner` or a hand-rolled `animate-spin` ring.",
        "Don't use a Skeleton alone: it is `aria-hidden`, so nothing tells assistive technology that content is loading.",
        "Don't colour the spinner green or blue; it is slate.",
      ],
      notes: "Skeleton has no call sites yet; it was approved as proposed.",
    }),
  ),
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] }, label: { control: "text" } },
  args: { size: "md", label: "Loading" },
} satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner size="sm" />
      <Spinner size="md" />
      <Spinner size="lg" />
    </div>
  ),
};

export const Skeletons: Story = {
  name: "Skeleton",
  render: () => (
    <div className="w-64 space-y-2" aria-busy="true">
      <Skeleton className="h-40 w-full rounded-md" />
      <Skeleton className="h-4 w-48" />
      <Skeleton className="h-4 w-32" />
    </div>
  ),
};
