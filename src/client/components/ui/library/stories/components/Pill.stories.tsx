import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Pill } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/Pill",
  component: Pill,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "A fully rounded (`rounded-full`) status marker: a leading dot with the state's name, or the text alone. Tones neutral/info/success/warning/danger; `pulse` marks a live state (motion-safe).",
      useWhen: [
        "A state: connected, failed, downloading, 7 of 8 services up, available/unavailable per node.",
        "`dot={false}` where the dot adds nothing (e.g. beside a coloured heading).",
        "`pulse` for in-progress states only.",
      ],
      dont: [
        "A Pill never carries a glyph (there is no `icon` prop); a chip with a glyph is a Badge.",
        "Don't rely on colour alone: the text always says the state.",
        "Don't use a Pill for metadata, categories or counts; that is a Badge.",
        "Don't pulse a static state.",
      ],
    }),
  ),
  argTypes: { tone: { control: "select", options: ["neutral", "info", "success", "warning", "danger"] }, dot: { control: "boolean" }, pulse: { control: "boolean" } },
  args: { children: "Connected", tone: "success", dot: true, pulse: false },
} satisfies Meta<typeof Pill>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Tones: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Pill tone="neutral">Idle</Pill>
      <Pill tone="info">Queued</Pill>
      <Pill tone="success">Connected</Pill>
      <Pill tone="warning">Degraded</Pill>
      <Pill tone="danger">Unavailable</Pill>
    </div>
  ),
};

export const DotTextOnlyPulse: Story = {
  name: "Dot, text only, pulse",
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Pill tone="success">With dot</Pill>
      <Pill tone="success" dot={false}>Text only</Pill>
      <Pill tone="info" pulse>Downloading</Pill>
    </div>
  ),
};
