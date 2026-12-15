import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { expect, userEvent, within } from "@storybook/test";
import { Toggle } from "../../../forms";
import { StatesGrid, focusPlay } from "./FormsKit";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof Toggle> = {
  title: "Components/Toggle",
  component: Toggle,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: 'A `role="switch"` button (slate) for an on/off setting. Space and Enter toggle it. `onChange` receives the new boolean.',
      useWhen: ["A setting that is on or off and takes effect as saved (Watch folder)."],
      dont: ["Don't use a Toggle for a choice among more than two options: use a Select.", "Don't use it without a label: wrap it in a Field or pass `aria-label`."],
    }),
  ),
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
