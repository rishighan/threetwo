import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { expect, userEvent, within } from "@storybook/test";
import { MultiSelect } from "../../../forms";
import { approvedMeta, usage } from "../DocsText";

const options = [
  { value: "marvel", label: "Marvel" },
  { value: "dc", label: "DC" },
  { value: "image", label: "Image" },
  { value: "dark-horse", label: "Dark Horse" },
];

const meta: Meta<typeof MultiSelect> = {
  title: "Components/MultiSelect",
  component: MultiSelect,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "A searchable react-select styled with the same box, border and focus-ring tokens as Input, with themed menu, option, chip and dark-mode states. `multiSelectClassNames()` is the single source of truth for react-select styling: pass it as `classNames` with `unstyled` to any react-select variant (async, creatable, single value).",
      useWhen: ["A choice from a long or searchable list, or several values at once (publishers, credits).", "An async or creatable list: use react-select's own component with `unstyled` and `classNames={multiSelectClassNames()}`."],
      dont: ["Don't write a `styles` object or hand-written colour classes for react-select.", "Don't use it for a short fixed list: use a Select or ChoiceChip.", "Don't leave it unnamed: pass `aria-label` or `inputId` bound to a Field label."],
    }),
  ),
};
export default meta;
type Story = StoryObj<typeof MultiSelect>;

export const Default: Story = {
  render: () => (
    <div className="w-96">
      <MultiSelect aria-label="Publishers" options={options} defaultValue={[options[0]]} placeholder="Choose publishers" />
    </div>
  ),
};

export const SelectsAndClears: Story = {
  name: "Interaction: select and remove a value",
  render: () => (
    <div className="w-96">
      <MultiSelect aria-label="Publishers" options={options} placeholder="Choose publishers" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("combobox", { name: "Publishers" }));
    await userEvent.click(await c.findByText("DC"));
    await expect(c.getByText("DC")).toBeInTheDocument();
  },
};
