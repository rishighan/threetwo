import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, PageHeader } from "../../primitives";
import { AsFound, ElementCounts, LiveExisting, Proposal, RoleSummary, auditParameters, historicalBanner } from "./AuditKit";
import { Header } from "../../layout/Header";

const meta: Meta = { title: "Audit/PageHeader", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Approved (canonical)",
  render: () => (
    <>
      <RoleSummary role="page-header" />
      <Proposal approved notes={<>The h1 most pages already use, with gray-900 replaced by slate-900, plus an optional subtitle and actions.</>}>
        <PageHeader title="Import" subtitle="Scan your comics folder and add new files to the library." actions={<Button variant="primary">Start import</Button>} />
        <PageHeader title="Settings" />
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="page-header" />
      <ElementCounts tags={["h1", "Header"]} />
      <LiveExisting source="src/client/components/ui/layout/Header.tsx" component="Header" notes="Rendered live; its classes are text-xl / underline only.">
        <Header headerContent="Recently imported" subHeaderContent="Recent library activity" iconClassNames="" />
        <Header headerContent="Wanted comics" subHeaderContent="Linked header" iconClassNames="" link="/wanted" />
      </LiveExisting>
      <AsFound role="page-header" context="className" />
    </>
  ),
};
