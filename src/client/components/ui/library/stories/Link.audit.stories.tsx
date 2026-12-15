import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Link } from "../proposed/Link";
import { AsFound, ElementCounts, Proposal, RoleSummary, auditParameters, proposedBanner } from "./AuditKit";

const meta: Meta = { title: "Proposed/Link", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="link" />
      <Proposal notes={<>Underlined slate text link with a visible focus ring. Nav links (Navbar2) are counted under TabsNav.</>}>
        <p className="text-sm text-slate-700 dark:text-slate-300">
          See the <Link href="#install">AirDC++ installation guide</Link> for platform instructions.
        </p>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="link" />
      <ElementCounts tags={["a", "Link"]} />
      <AsFound role="link" context="className" />
    </>
  ),
};
