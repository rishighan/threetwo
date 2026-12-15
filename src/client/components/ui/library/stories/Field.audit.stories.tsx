import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import * as A from "../proposed/forms/AlternativeA";
import * as B from "../proposed/forms/AlternativeB";
import { AsFound, ElementCounts, LiveExisting, Proposal, RoleSummary, auditParameters } from "./AuditKit";
import { ConnectionForm } from "../../inputs/ConnectionForm/ConnectionForm";

const meta: Meta = { title: "Library/Proposed/Field", tags: ["proposed"], parameters: auditParameters };
export default meta;
type Story = StoryObj;

const Sample = ({ alt }: { alt: typeof A }) => (
  <div className="w-80 space-y-4">
    <alt.Field label="Hostname" source="db" help="Without protocol.">
      {(c) => <alt.Input {...c} defaultValue="airdcpp.local" />}
    </alt.Field>
    <alt.Field label="Port" required error="Enter a number between 1 and 65535">
      {(c) => <alt.Input {...c} defaultValue="abc" />}
    </alt.Field>
  </div>
);

export const ProposedAlternatives: Story = {
  name: "Proposed (two alternatives)",
  render: () => (
    <>
      <RoleSummary role="field" />
      <Proposal
        notes={
          <>
            Design call 14: the app has no consistent input style to extract, so Field/Input/TextArea/Select/Toggle are built from
            scratch in two alternatives. Pick one in review pass 1. Full state grids are under <b>Library/Proposed/Forms</b>.
          </>
        }
      >
        <div className="flex flex-wrap gap-10">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Alternative A: boxed</p>
            <Sample alt={A} />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Alternative B: flat / underline</p>
            <Sample alt={B} />
          </div>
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
