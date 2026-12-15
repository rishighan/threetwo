import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, within } from "@storybook/test";
import { Input } from "../../../forms";
import { StatesGrid, focusPlay } from "./FormsKit";

const meta: Meta = {
  title: "Library/Approved/Forms/Input",
  tags: ["approved"],
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

export const States: Story = {
  render: () => <StatesGrid control="Input" />,
  play: focusPlay,
};

export const NumberNoSpinner: Story = {
  name: "Number: no stepper",
  render: () => (
    <div className="w-40">
      <Input type="number" min={1} max={65535} defaultValue={5600} aria-label="Port" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText("Port");
    await expect(input).toHaveAttribute("type", "number");
    await expect(input.className).toContain("[appearance:textfield]");
  },
};
