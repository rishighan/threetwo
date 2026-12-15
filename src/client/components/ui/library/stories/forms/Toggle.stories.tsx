import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { expect, userEvent, within } from "@storybook/test";
import { Toggle } from "../../../forms";
import { StatesGrid, focusPlay } from "./FormsKit";

const meta: Meta = {
  title: "Library/Approved/Forms/Toggle",
  tags: ["approved"],
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

export const States: Story = {
  render: () => <StatesGrid control="Toggle" />,
  play: focusPlay,
};

const Demo = () => {
  const [on, setOn] = useState(false);
  return <Toggle aria-label="Watch folder" checked={on} onChange={setOn} />;
};

export const TogglesOnClickAndKeyboard: Story = {
  name: "Interaction: click and Space toggle",
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const sw = within(canvasElement).getByRole("switch", { name: "Watch folder" });
    await expect(sw).toHaveAttribute("aria-checked", "false");
    await userEvent.click(sw);
    await expect(sw).toHaveAttribute("aria-checked", "true");
    sw.focus();
    await userEvent.keyboard(" ");
    await expect(sw).toHaveAttribute("aria-checked", "false");
  },
};
