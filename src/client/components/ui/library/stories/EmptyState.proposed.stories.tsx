import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button } from "../../primitives";
import { EmptyState } from "../proposed/EmptyState";
import { Description, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/EmptyState", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <>
      <Description>A quiet dashed block for a list or area with nothing to show, with an optional icon, message and action.</Description>
      <div className="space-y-4">
        <EmptyState title="No downloads yet" message="Search a hub or indexer to start one." icon="icon-[solar--download-minimalistic-bold-duotone]" action={<Button variant="primary">Search</Button>} />
        <EmptyState title="No matches found" />
      </div>
    </>
  ),
};
