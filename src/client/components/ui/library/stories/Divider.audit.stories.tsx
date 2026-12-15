import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Divider } from "../proposed/Divider";
import { AsFound, ElementCounts, Proposal, RoleSummary, auditParameters, proposedBanner } from "./AuditKit";

const meta: Meta = { title: "Proposed/Divider", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="divider" />
      <Proposal notes={<>Plain rule, or a labelled rule (the found <code>h-px flex-1</code> pattern). SectionHeading's <code>rule</code> covers the heading case.</>}>
        <div className="w-96">
          <p className="text-sm">Above</p>
          <Divider />
          <p className="text-sm">Below</p>
          <Divider label="Past imports" />
        </div>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="divider" />
      <ElementCounts tags={["hr"]} />
      <AsFound role="divider" context="className" />
    </>
  ),
};
