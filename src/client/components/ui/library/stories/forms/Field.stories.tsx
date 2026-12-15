import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, within } from "@storybook/test";
import { Field, Input } from "../../../forms";
import { Button } from "../../../primitives";
import { FieldGrid, focusPlay } from "./FormsKit";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof Field> = {
  title: "Components/Field",
  component: Field,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: 'Wraps one control with its label, help text, error and an optional source badge; wires `id`, `aria-describedby`, `aria-invalid` and `required` to the control through a render prop. Boxed style (the flat/underline alternative was rejected).',
      useWhen: ["Every form control that needs a label: wrap it in Field and spread the `c` props onto the control.", "Settings rows: `source=\"env\"` with `envKey` shows the badge with the environment variable name beside the label.", "`help` for one line of guidance, `error` for the validation message (it is linked to the control)."],
      dont: ["Don't render a label by hand next to an Input.", "Don't show a badge for `db` or `default` sources: only env gets one, and it shows the variable name, never the value.", "Don't add a per-row reset button; reset is not part of the pattern.", "Don't stretch fields across the page: keep rows within `max-w-2xl` (42rem); number and select fields stay compact."],
    }),
  ),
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
