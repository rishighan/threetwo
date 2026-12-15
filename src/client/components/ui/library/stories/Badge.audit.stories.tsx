import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Badge } from "../proposed/Badge";
import { AsFound, ElementCounts, Proposal, RoleSummary, Row, auditParameters } from "./AuditKit";

const meta: Meta = { title: "Library/Proposed/Badge", tags: ["proposed"], parameters: auditParameters };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="badge" />
      <Proposal
        notes={
          <>
            One shape (<code>rounded-md px-2 py-0.5 text-xs font-medium</code>) and five tones. Neutral keeps the dominant
            found colours (<code>bg-slate-100 text-slate-800 dark:bg-slate-400 dark:text-slate-900</code>); the coloured
            tones reuse the found <code>bg-X-100 text-X-800 dark:bg-X-900/40 dark:text-X-300</code> maps.
          </>
        }
      >
        <Row label="Tones">
          <Badge>Neutral</Badge>
          <Badge tone="info">Info</Badge>
          <Badge tone="success">Imported</Badge>
          <Badge tone="warning">Wanted</Badge>
          <Badge tone="danger">Missing</Badge>
        </Row>
        <Row label="With icon">
          <Badge icon="icon-[solar--book-2-bold]">12 issues</Badge>
          <Badge tone="success" icon="icon-[solar--check-circle-bold]">Matched</Badge>
        </Row>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="badge" />
      <ElementCounts tags={["Badge", "SourceBadge", "SourceKey"]} />
      <AsFound role="badge" context="className" />
    </>
  ),
};

export const AsFoundConstants: Story = {
  name: "As found: constants and maps",
  render: () => <AsFound role="badge" context="constant" />,
};
