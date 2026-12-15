import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { MultiSelect } from "../proposed/MultiSelect";
import { Description, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/MultiSelect", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

const options = [
  { value: "marvel", label: "Marvel" },
  { value: "dc", label: "DC" },
  { value: "image", label: "Image" },
  { value: "dark-horse", label: "Dark Horse" },
];

export const Default: Story = {
  render: () => (
    <>
      <Description>Searchable multi-value select styled like Input. Open the menu to see option hover and selected states.</Description>
      <div className="w-96">
        <MultiSelect aria-label="Publishers" options={options} defaultValue={[options[0]]} placeholder="Choose publishers" />
      </div>
    </>
  ),
};
