import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button } from "../proposed/Button";
import { SectionHeading } from "../proposed/SectionHeading";
import { AsFound, ElementCounts, Proposal, RoleSummary, auditParameters } from "./AuditKit";

const meta: Meta = { title: "Library/Proposed/SectionHeading", tags: ["proposed"], parameters: auditParameters };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="section-heading" />
      <Proposal notes={<>Title (h2 text-xl / h3 text-lg, font-semibold, slate-700), the uppercase eyebrow, and the ruled heading found in ConnectionForm / PastImportsTable.</>}>
        <SectionHeading>Connection</SectionHeading>
        <SectionHeading level={3}>Hubs</SectionHeading>
        <SectionHeading variant="eyebrow">Metadata sources</SectionHeading>
        <SectionHeading rule>Configure connection</SectionHeading>
        <SectionHeading actions={<Button size="sm">Add hub</Button>}>Hubs with action</SectionHeading>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="section-heading" />
      <ElementCounts tags={["h2", "h3", "h4", "h5", "h6"]} />
      <AsFound role="section-heading" context="className" />
    </>
  ),
};
