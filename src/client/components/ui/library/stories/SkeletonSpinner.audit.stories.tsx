import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Skeleton, Spinner } from "../../primitives";
import { AsFound, Proposal, RoleSummary, Row, auditParameters, historicalBanner } from "./AuditKit";

const meta: Meta = { title: "Audit/Spinner and Skeleton", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Approved (canonical)",
  render: () => (
    <>
      <RoleSummary role="skeleton-spinner" />
      <Proposal approved
        notes={
          <>
            Spinner: slate ring with a darker top segment, <code>role="status"</code> and a screen-reader label (found spinners
            are green <code>border-b-2</code> rings with no label). Skeleton has no call sites today: it is included only
            because loading lists currently show nothing; reject it if not wanted.
          </>
        }
      >
        <Row label="Spinner sizes">
          <Spinner size="sm" />
          <Spinner />
          <Spinner size="lg" label="Loading matches" />
        </Row>
        <Row label="Skeleton (no call sites yet)">
          <div className="w-64 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-4 w-56" />
            <Skeleton className="h-32 w-24 rounded-md" />
          </div>
        </Row>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="skeleton-spinner" />
      <AsFound role="skeleton-spinner" context="className" />
    </>
  ),
};
