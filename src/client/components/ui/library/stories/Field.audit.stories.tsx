import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Field, Input } from "../../forms";
import { AsFound, ElementCounts, LiveExisting, Proposal, RoleSummary, auditParameters, historicalBanner } from "./AuditKit";
import { ConnectionForm } from "../../inputs/ConnectionForm/ConnectionForm";

const meta: Meta = { title: "Audit/Field", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

export const ApprovedCanonical: Story = {
  name: "Approved (canonical)",
  render: () => (
    <>
      <RoleSummary role="field" />
      <Proposal
        approved
        notes={
          <>
            Design call 14: the app had no consistent input style to extract, so Field/Input/TextArea/Select/Toggle were built from
            scratch; the owner approved the boxed style on 2026-12-15 (the flat/underline alternative was rejected). Full state grids are
            under <b>Components/Field</b>, <b>Components/Input</b> and the other form controls.
          </>
        }
      >
        <div className="w-80 space-y-4">
          <Field label="Hostname" source="db" help="Without protocol.">
            {(c) => <Input {...c} defaultValue="airdcpp.local" />}
          </Field>
          <Field label="Port" required error="Enter a number between 1 and 65535">
            {(c) => <Input {...c} defaultValue="abc" />}
          </Field>
        </div>
      </Proposal>
    </>
  ),
};

export const LiveExistingComponent: Story = {
  name: "Live: ConnectionForm",
  render: () => (
    <LiveExisting
      source="src/client/components/ui/inputs/ConnectionForm/ConnectionForm.tsx" component="ConnectionForm"
      notes="The most complete styled form in the app: filled slate inputs, gray/slate mix, focus:shadow-outline-blue and sm:text-md generate no CSS."
    >
      <ConnectionForm formHeading="AirDC++ connection" submitHandler={() => undefined} initialData={{ protocol: "http", hostname: "localhost", port: "5600" }} />
    </LiveExisting>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="field" />
      <ElementCounts tags={["input", "select", "textarea", "label", "Field", "Select", "form"]} />
      <AsFound role="field" context="className" />
    </>
  ),
};

export const AsFoundConstants: Story = {
  name: "As found: constants and maps",
  render: () => <AsFound role="field" context="constant" />,
};
