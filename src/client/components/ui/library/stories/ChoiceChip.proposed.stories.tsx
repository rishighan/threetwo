import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { ChoiceChip } from "../proposed/ChoiceChip";
import { Description, Row, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/ChoiceChip", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <>
      <Description>A chip backed by a radio or checkbox, for short choice sets. Tab to focus, arrow keys or Space to choose.</Description>
      <Row label="Radio group">
        <ChoiceChip name="resource" label="Volumes" defaultChecked />
        <ChoiceChip name="resource" label="Issues" />
        <ChoiceChip name="resource" label="Unavailable" disabled />
      </Row>
      <Row label="Checkbox chips">
        <ChoiceChip type="checkbox" label="ComicVine" defaultChecked />
        <ChoiceChip type="checkbox" label="Metron" />
      </Row>
    </>
  ),
};
