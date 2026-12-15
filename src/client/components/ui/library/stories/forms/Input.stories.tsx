import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, within } from "@storybook/test";
import { Input } from "../../../forms";
import { StatesGrid, focusPlay } from "./FormsKit";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof Input> = {
  title: "Components/Input",
  component: Input,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: 'Boxed single-line text input (slate focus ring). `type="number"` hides the browser stepper.',
      useWhen: ["Text, URL, path, number and secret entry, inside a Field."],
      dont: ["Don't show number steppers (spin buttons); the approved Input hides them.", "Don't use a raw `<input className=...>`.", "Don't make a number input full width: use a compact width (about `w-40`)."],
    }),
  ),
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
