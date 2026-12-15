import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Icon } from "../../primitives";
import { AsFound, Proposal, RoleSummary, Row, auditParameters, historicalBanner } from "./AuditKit";

const meta: Meta = { title: "Audit/Icon", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Approved (canonical)",
  render: () => (
    <>
      <RoleSummary role="icon" />
      <Proposal approved notes={<>Three sizes (h-4/h-5/h-6), decorative by default (<code>aria-hidden</code>), announced when given a label. Pass the full Iconify class literally.</>}>
        <Row label="sm / md / lg">
          <Icon icon="icon-[solar--settings-bold-duotone]" size="sm" />
          <Icon icon="icon-[solar--settings-bold-duotone]" />
          <Icon icon="icon-[solar--settings-bold-duotone]" size="lg" />
        </Row>
        <Row label="Style rule">
          <p className="max-w-xl text-sm text-slate-700 dark:text-slate-200">
            Solar <strong>bold-duotone</strong> is the single icon style (owner decision). Every glyph below uses it; outline, bold,
            linear and broken variants are not used.
          </p>
          <Icon icon="icon-[solar--book-2-bold-duotone]" />
          <Icon icon="icon-[solar--bell-bold-duotone]" />
          <Icon icon="icon-[solar--download-minimalistic-bold-duotone]" />
          <Icon icon="icon-[solar--danger-triangle-bold-duotone]" />
        </Row>
        <Row label="Labelled (role=img)">
          <Icon icon="icon-[solar--check-circle-bold-duotone]" label="Matched" className="text-green-600" />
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
