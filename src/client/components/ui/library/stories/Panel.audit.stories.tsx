import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button } from "../../primitives";
import { Panel } from "../proposed/Panel";
import { AsFound, ElementCounts, LiveExisting, Proposal, RoleSummary, Row, auditParameters, proposedBanner } from "./AuditKit";
import StatsCard from "../../feedback/StatsCard";
import Card from "../../data-display/Carda";

const meta: Meta = { title: "Proposed/Panel", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
export default meta;
type Story = StoryObj;

/** Inline SVG cover placeholder so the story needs no image assets. */
const cover =
  "data:image/svg+xml;utf8," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="240"><rect width="160" height="240" fill="#94a3b8"/><text x="80" y="125" font-size="16" text-anchor="middle" fill="#0f172a">cover</text></svg>');

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="panel" />
      <Proposal
        notes={
          <>
            One surface: <code>rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800</code>, optional
            header (title + actions) and footer, and an optional <code>state</code> that uses the existing <code>card-*</code> tokens.
          </>
        }
      >
        <Row label="Plain / with header and footer">
          <div className="w-72">
            <Panel>Body text inside a plain panel.</Panel>
          </div>
          <div className="w-80">
            <Panel title="AirDC++" actions={<Button size="sm" variant="ghost">Edit</Button>} footer={<Button size="sm" variant="primary">Save</Button>}>
              Connected to 3 hubs.
            </Panel>
          </div>
        </Row>
        <Row label="state (card-* tokens)">
          {(["wanted", "missing", "scraped", "imported", "uncompressed", "delete", "info"] as const).map((s) => (
            <div key={s} className="w-40">
              <Panel state={s} title={s}>
                card-{s}
              </Panel>
            </div>
          ))}
        </Row>
      </Proposal>
    </>
  ),
};

export const LiveExistingComponents: Story = {
  name: "Live: StatsCard and Card (Carda)",
  render: () => (
    <>
      <LiveExisting source="src/client/components/ui/feedback/StatsCard.tsx" component="StatsCard" notes="Default label colour is text-gray-200; backgroundColor accepts a hex or a class.">
        <div className="flex gap-3">
          <StatsCard value={42} label="imported in database" backgroundColor="#d8dab2" valueColor="text-gray-800" />
          <StatsCard value={3} label="missing files" backgroundColor="bg-card-missing" valueColor="text-slate-800" labelColor="text-slate-700" />
          <StatsCard value={1200} label="default colours" />
        </div>
      </LiveExisting>
      <LiveExisting
        source="src/client/components/ui/data-display/Carda.tsx" component="Card"
        notes="Orientations 'horizontal' and 'vertical' use Bulma-era classes (card-content, generic-card, is-size-8 …) that generate no CSS."
      >
        <div className="flex flex-wrap items-start gap-4">
          {(["vertical-2", "horizontal-small", "horizontal-medium", "cover-only", "vertical"] as const).map((o) => (
            <div key={o} className="w-48">
              <p className="mb-1 font-hasklig text-xs text-slate-500">orientation="{o}"</p>
              <Card orientation={o} imageUrl={cover} title="Comic title #1" hasDetails={o !== "cover-only"}>
                <p className="p-2 text-xs">details</p>
              </Card>
            </div>
          ))}
          <div className="w-48">
            <p className="mb-1 font-hasklig text-xs text-slate-500">vertical-2, cardState="missing"</p>
            <Card orientation="vertical-2" imageUrl={cover} title="Missing file" cardState="missing" />
          </div>
        </div>
      </LiveExisting>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="panel" />
      <ElementCounts tags={["Card", "StatsCard"]} />
      <AsFound role="panel" context="className" />
    </>
  ),
};

export const AsFoundConstants: Story = {
  name: "As found: constants and maps",
  render: () => <AsFound role="panel" context="constant" />,
};
