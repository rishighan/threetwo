import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Icon } from "../proposed/Icon";
import { AsFound, Proposal, RoleSummary, Row, auditParameters } from "./AuditKit";

const meta: Meta = { title: "Library/Proposed/Icon", tags: ["proposed"], parameters: auditParameters };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="icon" />
      <Proposal notes={<>Three sizes (h-4/h-5/h-6), decorative by default (<code>aria-hidden</code>), announced when given a label. Pass the full Iconify class literally.</>}>
        <Row label="sm / md / lg">
          <Icon icon="icon-[solar--settings-outline]" size="sm" />
          <Icon icon="icon-[solar--settings-outline]" />
          <Icon icon="icon-[solar--settings-outline]" size="lg" />
        </Row>
        <Row label="Labelled (role=img)">
          <Icon icon="icon-[solar--check-circle-bold]" label="Matched" className="text-green-600" />
        </Row>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="icon" />
      <AsFound role="icon" context="className" />
    </>
  ),
};

export const AsFoundConstants: Story = {
  name: "As found: constants and maps",
  render: () => <AsFound role="icon" context="constant" />,
};
