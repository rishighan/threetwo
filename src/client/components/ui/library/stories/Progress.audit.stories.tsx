import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Progress } from "../proposed/Progress";
import { AsFound, ElementCounts, LiveExisting, Proposal, RoleSummary, auditParameters, proposedBanner } from "./AuditKit";
import { ProgressBar } from "../../feedback/ProgressBar";

const meta: Meta = { title: "Proposed/Progress", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="progress" />
      <Proposal notes={<>ProgressBar's look with a slate track and <code>role="progressbar"</code> + aria values (the original has none).</>}>
        <div className="w-96 space-y-4">
          <Progress value={45} max={100} label="Importing 45 / 100" />
          <Progress value={100} max={100} label="100 / 100 imported" />
        </div>
      </Proposal>
    </>
  ),
};

export const LiveExistingComponent: Story = {
  name: "Live: ProgressBar",
  render: () => (
    <LiveExisting source="src/client/components/ui/feedback/ProgressBar.tsx" component="ProgressBar" notes="isActive adds animate-shimmer, which generates no CSS.">
      <div className="w-96 space-y-4">
        <ProgressBar current={45} total={100} isActive activeLabel="Importing 45 / 100" />
        <ProgressBar current={100} total={100} completeLabel="100 / 100 imported" />
      </div>
    </LiveExisting>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="progress" />
      <ElementCounts tags={["ProgressBar"]} />
      <AsFound role="progress" context="className" />
    </>
  ),
};
