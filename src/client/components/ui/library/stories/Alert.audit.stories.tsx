import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Alert } from "../proposed/Alert";
import { AsFound, ElementCounts, LiveExisting, Proposal, RoleSummary, auditParameters, proposedBanner } from "./AuditKit";
import { AlertBanner } from "../../feedback/AlertBanner";
import { AlertCard } from "../../feedback/AlertCard";

const meta: Meta = { title: "Proposed/Alert", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
export default meta;
type Story = StoryObj;

const tones = ["error", "warning", "info", "success"] as const;

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="alert" />
      <Proposal
        notes={
          <>
            One component replacing AlertBanner and AlertCard (same shape, slightly different maps). Errors and warnings use
            <code> role="alert"</code>; info and success use <code>role="status"</code>. Dismiss button is labelled.
          </>
        }
      >
        {tones.map((t) => (
          <Alert key={t} tone={t} title={`${t[0].toUpperCase()}${t.slice(1)} title`} onDismiss={() => undefined}>
            Message text for the {t} tone.
          </Alert>
        ))}
        <Alert tone="info">Without a title or dismiss button.</Alert>
      </Proposal>
    </>
  ),
};

export const LiveExistingComponents: Story = {
  name: "Live: AlertBanner and AlertCard",
  render: () => (
    <>
      <LiveExisting source="src/client/components/ui/feedback/AlertBanner.tsx" component="AlertBanner">
        <div className="space-y-3">
          {tones.map((t) => (
            <AlertBanner key={t} severity={t} title={`AlertBanner ${t}`} onClose={() => undefined}>
              Message text.
            </AlertBanner>
          ))}
        </div>
      </LiveExisting>
      <LiveExisting source="src/client/components/ui/feedback/AlertCard.tsx" component="AlertCard" notes="Differences from AlertBanner: success is green (not emerald), warning border amber-300 (not amber-500), dismiss button has no aria-label.">
        <div className="space-y-3">
          {tones.map((t) => (
            <AlertCard key={t} variant={t} title={`AlertCard ${t}`} onDismiss={() => undefined}>
              Message text.
            </AlertCard>
          ))}
        </div>
      </LiveExisting>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="alert" />
      <ElementCounts tags={["AlertBanner", "AlertCard"]} />
      <AsFound role="alert" context="className" />
    </>
  ),
};

export const AsFoundConstants: Story = {
  name: "As found: constants and maps",
  render: () => <AsFound role="alert" context="constant" />,
};
