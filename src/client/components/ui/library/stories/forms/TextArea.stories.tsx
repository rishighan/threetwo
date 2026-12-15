import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { StatesGrid, focusPlay } from "./FormsKit";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof TextArea> = {
  title: "Components/TextArea",
  component: TextArea,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: 'Boxed multi-line input (4 rows by default).',
      useWhen: ["Longer free text and one-per-line lists, inside a Field."],
      dont: ["Don't use a raw `<textarea>`.", "Don't use it for single-line values."],
    }),
  ),
};
export default meta;
type Story = StoryObj;

export const States: Story = {
  render: () => <StatesGrid control="TextArea" />,
  play: focusPlay,
};
