import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, userEvent, within } from "@storybook/test";
import { Checkbox } from "../../../forms";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof Checkbox> = {
  title: "Components/Checkbox",
  component: Checkbox,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "A native checkbox (16px, slate accent) with a visible label to its right. The whole label is the click target; keyboard focus shows a slate ring.",
      useWhen: ["A single yes/no choice, or one row in a list of independent options.", "Selecting rows in a table or list, with a label naming the row."],
      dont: ["Don't use a Checkbox for a setting that applies immediately: use a Toggle.", "Don't use it for a choice among exclusive options: use ChoiceChip radios or a Select.", "Don't leave it unlabelled: the `label` prop is required."],
    }),
  ),
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-3">
      <Checkbox label="Include variants" />
      <Checkbox label="Include reprints" defaultChecked />
      <Checkbox label="Archived" disabled />
      <Checkbox label="Archived and checked" disabled defaultChecked />
    </div>
  ),
};

export const TogglesOnClickAndSpace: Story = {
  name: "Interaction: click and Space toggle",
  render: () => <Checkbox label="Include variants" />,
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("checkbox", { name: "Include variants" });
    await userEvent.click(box);
    await expect(box).toBeChecked();
    box.focus();
    await userEvent.keyboard(" ");
    await expect(box).not.toBeChecked();
  },
};
