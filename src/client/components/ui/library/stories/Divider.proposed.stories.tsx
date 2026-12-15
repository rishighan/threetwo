import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Divider } from "../proposed/Divider";
import { Description, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/Divider", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <>
      <Description>A plain rule, or a labelled rule, to separate blocks.</Description>
      <div className="w-96">
        <p className="text-sm">Above</p>
        <Divider />
        <p className="text-sm">Below</p>
        <Divider label="Past imports" />
      </div>
    </>
  ),
};
