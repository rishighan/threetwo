import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, userEvent, within } from "@storybook/test";
import { Field, Select } from "../../../forms";
import { StatesGrid, focusPlay } from "./FormsKit";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof Select> = {
  title: "Components/Select",
  component: Select,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: 'Boxed native `<select>` with the approved chevron (Solar `alt-arrow-down-linear`: arrows are linear).',
      useWhen: ["Choosing one of a short, fixed list (protocol, mode), inside a Field."],
      dont: ["Don't build a custom dropdown for a short list.", "Don't make it full width: use a compact width.", "react-select, date pickers and radio/checkbox chips are other widgets and are not part of this component."],
    }),
  ),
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
