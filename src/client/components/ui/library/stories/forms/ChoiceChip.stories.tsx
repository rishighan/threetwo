import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, userEvent, within } from "@storybook/test";
import { ChoiceChip } from "../../../forms";
import { Button } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof ChoiceChip> = {
  title: "Components/ChoiceChip",
  component: ChoiceChip,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "A rounded chip backed by a real radio or checkbox input (visually hidden). Selected chips fill slate; keyboard focus shows a ring on the chip. Radio chips share a `name` and move with the arrow keys; checkbox chips toggle with Space.",
      useWhen: ["A short exclusive choice (Volumes / Issues): radio chips in a `fieldset` with a `legend`.", "A short set of independent options shown as chips: checkbox chips.", "`size=\"sm\"` (text-xs, the height of a Button `sm`) for compact toolbars such as a view or filter control above dense content; the default `md` (text-sm) everywhere else."],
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

export const Sizes: Story = {
  name: "Sizes: md (default) and sm",
  render: () => (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-wrap items-center gap-2">
        <legend className="sr-only">Size md</legend>
        <span aria-hidden="true" className="w-8 text-xs text-slate-500 dark:text-slate-400">md</span>
        <ChoiceChip name="size-md" label="All" defaultChecked />
        <ChoiceChip name="size-md" label="Conflicts 3" />
        <ChoiceChip name="size-md" label="Changed" />
      </fieldset>
      <fieldset className="flex flex-wrap items-center gap-1.5">
        <legend className="sr-only">Size sm</legend>
        <span aria-hidden="true" className="w-8 text-xs text-slate-500 dark:text-slate-400">sm</span>
        <ChoiceChip size="sm" name="size-sm" label="All" defaultChecked />
        <ChoiceChip size="sm" name="size-sm" label="Conflicts 3" />
        <ChoiceChip size="sm" name="size-sm" label="Changed" />
        <Button size="sm" variant="secondary">Button sm</Button>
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
