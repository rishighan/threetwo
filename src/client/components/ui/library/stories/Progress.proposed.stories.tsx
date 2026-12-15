import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Progress } from "../proposed/Progress";
import { Description, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/Progress", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <>
      <Description>Known progress of a long task: a slate track with <code>role="progressbar"</code> and aria values.</Description>
      <div className="w-96 space-y-4">
        <Progress value={45} max={100} label="Importing 45 / 100" />
        <Progress value={100} max={100} label="100 / 100 imported" />
      </div>
    </>
  ),
};
