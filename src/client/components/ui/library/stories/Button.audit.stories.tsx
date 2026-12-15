import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, IconButton } from "../../primitives";
import { AsFound, ElementCounts, Proposal, RoleSummary, Row, auditParameters, historicalBanner } from "./AuditKit";

const meta: Meta = { title: "Audit/Button", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

export const ProposedCanonical: Story = {
  name: "Approved (canonical)",
  render: () => (
    <>
      <RoleSummary role="button" />
      <Proposal approved
        notes={
          <>
            Four variants and two sizes. Primary keeps the app's green action colour (the most repeated button today:
            <code> rounded-lg border border-green-400 bg-green-200 … focus:ring</code>); secondary, danger and ghost are
            slate/red. Loading shows the approved <code>Spinner</code>, disables the button and sets <code>aria-busy</code>. Icon-only buttons require a label.
          </>
        }
      >
        <Row label="Variants (md)">
          <Button variant="primary">Save</Button>
          <Button variant="secondary">Cancel</Button>
          <Button variant="danger">Delete</Button>
          <Button variant="ghost">Skip</Button>
        </Row>
        <Row label="Small">
          <Button size="sm" variant="primary">Save</Button>
          <Button size="sm">Cancel</Button>
          <Button size="sm" variant="danger">Delete</Button>
          <Button size="sm" variant="ghost">Skip</Button>
        </Row>
        <Row label="With icon / loading / disabled">
          <Button variant="primary" icon="icon-[solar--diskette-bold-duotone]">Save</Button>
          <Button variant="primary" loading>Saving</Button>
          <Button variant="danger" loading>Deleting</Button>
          <Button disabled>Disabled</Button>
        </Row>
        <Row label="IconButton (icon-only, labelled)">
          <IconButton icon="icon-[solar--close-circle-bold]" label="Close" />
          <IconButton icon="icon-[solar--settings-outline]" label="Settings" />
        </Row>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="button" />
      <ElementCounts tags={["button"]} />
      <AsFound role="button" context="className" />
    </>
  ),
};

export const AsFoundConstants: Story = {
  name: "As found: constants and maps",
  render: () => <AsFound role="button" context="constant" />,
};
