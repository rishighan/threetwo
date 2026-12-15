/** Review stories: one pull-list card per issue, variants folded under a "+N variants" toggle. No backend. */
import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { PullListIssueCard, PullListIssue } from "./PullListIssueCard";

const cover = (c: string) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300"><rect width="200" height="300" fill="${c}"/></svg>`)}`;

const grouped: PullListIssue = {
  name: "Absolute Flash #22",
  publisher: "DC Comics",
  cover: cover("#94a3b8"),
  url: "/comic/8133696/absolute-flash-22",
  variantCount: 3,
  variants: [
    { name: "B", cover: cover("#cbd5e1"), url: "/comic/8133696/absolute-flash-22?variant=1", variantKind: "cover", variantLabel: "Cover B KyuYong Eom Variant", variantId: "1", variantConfidence: "high" },
    { name: "D", cover: cover("#64748b"), url: "/comic/8133696/absolute-flash-22?variant=2", variantKind: "incentive", variantLabel: "Cover D 1:25 Aka Variant", variantId: "2", incentiveRatio: "1:25", variantConfidence: "high" },
    { name: "X", cover: cover("#e2e8f0"), url: "/comic/8133696/absolute-flash-22?variant=3", variantKind: "other", variantLabel: "Odd Variant", variantId: "3", variantConfidence: "low" },
  ],
};

const meta: Meta<typeof PullListIssueCard> = {
  title: "Patterns/Variant covers",
  component: PullListIssueCard,
  decorators: [(Story) => <div style={{ width: 260 }}><Story /></div>],
  args: { onWant: () => {} },
};
export default meta;
type Story = StoryObj<typeof PullListIssueCard>;

export const WithVariants: Story = { args: { issue: grouped } };
export const NoVariants: Story = { args: { issue: { ...grouped, variantCount: 0, variants: [] } } };
