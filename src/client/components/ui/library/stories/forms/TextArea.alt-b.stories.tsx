import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { StatesGrid, focusPlay } from "./FormsKit";

/** From-scratch form control (design call 14: nothing to extract). Pick A or B in review pass 1. */
const meta: Meta = {
  title: "Library/Proposed/Forms/TextArea — Alternative B",
  tags: ["proposed"],
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

export const States: Story = {
  render: () => <StatesGrid alt="B" control="TextArea" />,
  play: focusPlay,
};
