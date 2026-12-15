import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { DatePickerField } from "../proposed/DatePickerField";
import { Field } from "../../forms";
import { Description, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/DatePicker", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

const Demo = () => {
  const [date, setDate] = useState<Date | undefined>();
  return (
    <Field label="Week of" help="Type a date or use the calendar.">
      {(c) => <DatePickerField {...c} value={date} onChange={setDate} />}
    </Field>
  );
};

export const Default: Story = {
  render: () => (
    <>
      <Description>A date field inside a Field: typed entry plus a calendar popover.</Description>
      <Demo />
    </>
  ),
};
