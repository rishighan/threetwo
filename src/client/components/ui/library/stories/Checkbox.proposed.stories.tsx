import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Checkbox } from "../proposed/Checkbox";
import { Description, Row, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/Checkbox", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <>
      <Description>A checkbox with a visible label, for single yes/no choices and lists of options.</Description>
      <Row label="Unchecked, checked, disabled">
        <Checkbox label="Include variants" />
        <Checkbox label="Include reprints" defaultChecked />
        <Checkbox label="Archived" disabled />
      </Row>
    </>
  ),
};
