import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Link } from "../proposed/Link";
import { Description, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/Link", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <>
      <Description>Underlined slate text link with a visible focus ring.</Description>
      <p className="text-sm text-slate-700 dark:text-slate-300">
        See the <Link href="#install">AirDC++ installation guide</Link> for platform instructions.
      </p>
    </>
  ),
};
