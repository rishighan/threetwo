import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { StatesGrid, focusPlay } from "./FormsKit";

const meta: Meta = {
  title: "Library/Approved/Forms/TextArea",
  tags: ["approved"],
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

export const States: Story = {
  render: () => <StatesGrid control="TextArea" />,
  play: focusPlay,
};
