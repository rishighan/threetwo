import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button } from "../../primitives";
import { EmptyState } from "../proposed/EmptyState";
import { AsFound, Proposal, RoleSummary, auditParameters, proposedBanner } from "./AuditKit";

const meta: Meta = { title: "Proposed/EmptyState", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="empty-state" />
      <Proposal notes={<>Empty states are plain text today (and ZeroState renders unstyled). Proposal: one quiet dashed block with optional icon, message and action.</>}>
        <EmptyState title="No downloads yet" message="Search a hub or indexer to start one." icon="icon-[solar--download-minimalistic-bold-duotone]" action={<Button variant="primary">Search</Button>} />
        <EmptyState title="No matches found" />
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="empty-state" />
      <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
        Detected by the element's own text starting with "No…", "Nothing…" etc. Empty states rendered through i18n keys or variables are not detected.
      </p>
      <AsFound role="empty-state" context="className" />
    </>
  ),
};
