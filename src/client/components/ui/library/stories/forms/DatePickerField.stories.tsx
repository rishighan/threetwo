import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { expect, userEvent, within } from "@storybook/test";
import { DatePickerField, Field } from "../../../forms";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof DatePickerField> = {
  title: "Components/DatePickerField",
  component: DatePickerField,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "Two modes. `variant=\"typeable\"` (default): a text input (typed `yyyy-MM-dd`) with a calendar button that opens a day picker. Choosing a day fills the input and closes the calendar, returning focus to the button. Escape or a click outside closes it. Typing a valid date updates the value; an invalid one clears it. `variant=\"picker\"`: no text input; one secondary Button with the calendar glyph and the chosen date in a readable form (\"Wed, Dec 9, 2026\") opens the same calendar; its accessible name is the Field label plus the date. Re-picking the chosen day keeps it (the picker never clears).",
      useWhen: ["`picker`: a single date nobody types, such as the Dashboard pull list's "Releases for the week of" heading.", "`typeable`: a single date that is often typed or pasted (a known date)."],
      dont: ["Don't add a text input next to a `picker`; use `typeable` instead.", "Don't use it for a date range or a date and time.", "Don't render it without a Field label.", "Don't import `react-day-picker` styles elsewhere: the component brings its own."],
    }),
  ),
};
export default meta;
type Story = StoryObj<typeof DatePickerField>;

const Demo = () => {
  const [date, setDate] = useState<Date | undefined>();
  return (
    <Field label="Week of" help="Type a date or use the calendar.">
      {(c) => <DatePickerField {...c} value={date} onChange={setDate} />}
    </Field>
  );
};

export const Default: Story = { render: () => <Demo /> };

export const OpensAndEscapeCloses: Story = {
  name: "Interaction: open, then Escape closes",
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const btn = c.getByRole("button", { name: "Pick a date" });
    await userEvent.click(btn);
    await expect(c.getByRole("dialog", { name: "Calendar" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await expect(c.queryByRole("dialog")).toBeNull();
  },
};

const PickerDemo = () => {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 9));
  return (
    <Field label="Week of">
      {(c) => <DatePickerField {...c} variant="picker" value={date} onChange={setDate} />}
    </Field>
  );
};

export const Picker: Story = { name: "Picker (button only)", render: () => <PickerDemo /> };

export const PickerOpensAndEscapeCloses: Story = {
  name: "Interaction: picker opens, then Escape closes",
  render: () => <PickerDemo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const btn = c.getByRole("button", { name: "Week of Wed, Dec 9, 2026" });
    await userEvent.click(btn);
    await expect(c.getByRole("dialog", { name: "Calendar" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await expect(c.queryByRole("dialog")).toBeNull();
    await expect(btn).toHaveFocus();
  },
};
