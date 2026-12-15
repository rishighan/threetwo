import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, within } from "@storybook/test";
import { Field, Input } from "../../../forms";
import { Button } from "../../../primitives";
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

export const BadgesBesideLabel: Story = {
  name: "Badges sit next to the label; action at the right",
  render: () => (
    <div className="w-96 space-y-6">
      <Field label="Hostname" source="db" action={<Button variant="ghost" size="sm">Reset to default</Button>}>
        {(c) => <Input {...c} defaultValue="airdcpp.local" />}
      </Field>
      <Field label="Library path" source="env" envKey="LIBRARY_PATH">
        {(c) => <Input {...c} defaultValue="/comics" />}
      </Field>
      <Field label="Timeout" source="default">
        {(c) => <Input {...c} defaultValue="30" />}
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.queryByText("Saved")).toBeNull();
    await expect(c.getByText("LIBRARY_PATH")).toBeVisible();
    await expect(c.queryByText("Default")).toBeNull();
  },
};
