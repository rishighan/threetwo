import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, userEvent, within } from "@storybook/test";
import { ChoiceChip } from "../../../forms";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof ChoiceChip> = {
  title: "Components/ChoiceChip",
  component: ChoiceChip,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "A rounded chip backed by a real radio or checkbox input (visually hidden). Selected chips fill slate; keyboard focus shows a ring on the chip. Radio chips share a `name` and move with the arrow keys; checkbox chips toggle with Space.",
      useWhen: ["A short exclusive choice (Volumes / Issues): radio chips in a `fieldset` with a `legend`.", "A short set of independent options shown as chips: checkbox chips.", "One size only (text-sm); there is no compact variant."],
      dont: ["Don't use chips for more than about six options: use a Select.", "Don't put radio chips outside a named group: wrap them in a `fieldset` and `legend` (it can be `sr-only`).", "Don't use ChoiceChip for a single on/off setting: use a Toggle or a Checkbox."],
    }),
  ),
};
export default meta;
type Story = StoryObj<typeof ChoiceChip>;

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-sm font-medium text-slate-700 dark:text-slate-200">Resource</legend>
        <ChoiceChip name="resource" label="Volumes" defaultChecked />
        <ChoiceChip name="resource" label="Issues" />
        <ChoiceChip name="resource" label="Unavailable" disabled />
      </fieldset>
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-1 text-sm font-medium text-slate-700 dark:text-slate-200">Sources</legend>
        <ChoiceChip type="checkbox" label="ComicVine" defaultChecked />
        <ChoiceChip type="checkbox" label="Metron" />
      </fieldset>
    </div>
  ),
};

export const ArrowKeysMoveTheChoice: Story = {
  name: "Interaction: arrow keys move a radio chip group",
  render: () => (
    <fieldset className="flex gap-2">
      <legend className="sr-only">Resource</legend>
      <ChoiceChip name="r" label="Volumes" defaultChecked />
      <ChoiceChip name="r" label="Issues" />
    </fieldset>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const vol = c.getByRole("radio", { name: "Volumes" });
    vol.focus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(c.getByRole("radio", { name: "Issues" })).toBeChecked();
  },
};
