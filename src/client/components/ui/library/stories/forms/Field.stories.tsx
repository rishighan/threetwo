import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, within } from "@storybook/test";
import { Field, Input } from "../../../forms";
import { FieldGrid, focusPlay } from "./FormsKit";

const meta: Meta = {
  title: "Library/Approved/Forms/Field",
  tags: ["approved"],
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

export const States: Story = {
  render: () => <FieldGrid />,
  play: focusPlay,
};

export const ErrorWiring: Story = {
  name: "Interaction: error is linked to the control",
  render: () => (
    <div className="w-80">
      <Field label="Port" required error="Enter a number between 1 and 65535" help="Default 5600.">
        {(c) => <Input {...c} defaultValue="abc" />}
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByLabelText(/Port/);
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const described = input.getAttribute("aria-describedby") ?? "";
    await expect(described.split(" ").length).toBe(2);
    await expect(within(canvasElement).getByText("Enter a number between 1 and 65535")).toBeVisible();
  },
};
