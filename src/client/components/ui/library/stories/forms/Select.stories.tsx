import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, userEvent, within } from "@storybook/test";
import { Field, Select } from "../../../forms";
import { StatesGrid, focusPlay } from "./FormsKit";

const meta: Meta = {
  title: "Library/Approved/Forms/Select",
  tags: ["approved"],
  parameters: { layout: "padded" },
};
export default meta;
type Story = StoryObj;

export const States: Story = {
  render: () => <StatesGrid control="Select" />,
  play: focusPlay,
};

export const PicksAnOption: Story = {
  name: "Interaction: pick an option",
  render: () => (
    <div className="w-80">
      <Field label="Protocol">
        {(c) => (
          <Select {...c} defaultValue="http">
            <option value="http">http://</option>
            <option value="https">https://</option>
          </Select>
        )}
      </Field>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByLabelText("Protocol") as HTMLSelectElement;
    await userEvent.selectOptions(select, "https");
    await expect(select.value).toBe("https");
  },
};
