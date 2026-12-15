import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { SideNav, Tabs } from "../proposed/TabsNav";
import { AsFound, ElementCounts, Proposal, RoleSummary, Row, auditParameters, proposedBanner } from "./AuditKit";

const meta: Meta = { title: "Proposed/TabsNav", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
export default meta;
type Story = StoryObj;

const TabsDemo = () => {
  const [active, setActive] = useState("volume");
  const tabs = [
    { id: "volume", label: "Volume information" },
    { id: "archive", label: "Archive operations" },
    { id: "downloads", label: "Downloads", count: 3 },
  ];
  return (
    <div>
      <Tabs tabs={tabs} active={active} onChange={setActive} label="Comic detail sections" panelIdPrefix="demo" />
      {tabs.map((t) => (
        <div key={t.id} id={`demo-${t.id}`} role="tabpanel" aria-labelledby={`demo-tab-${t.id}`} hidden={t.id !== active} className="p-3 text-sm">
          Panel: {t.label}
        </div>
      ))}
    </div>
  );
};

const SideNavDemo = () => {
  const [active, setActive] = useState("airdcpp");
  return (
    <SideNav
      label="Settings sections"
      active={active}
      onSelect={setActive}
      items={[
        { id: "general", label: "General" },
        { id: "downloads", label: "Downloads", children: [{ id: "airdcpp", label: "AirDC++" }, { id: "qbittorrent", label: "qBittorrent" }] },
        { id: "metadata", label: "Metadata" },
      ]}
    />
  );
};

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="tabs-nav" />
      <Proposal
        notes={
          <>
            Tabs: real <code>role="tablist"/"tab"</code>, <code>aria-selected</code>, roving tabindex, Left/Right/Home/End keys
            (TabControls today uses <code>&lt;a&gt;</code> without href and marks every tab <code>aria-current</code>). SideNav:
            vertical buttons with <code>aria-current="page"</code>, nested one level (Settings).
          </>
        }
      >
        <Row label="Tabs (try the arrow keys)">
          <TabsDemo />
        </Row>
        <Row label="SideNav">
          <SideNavDemo />
        </Row>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="tabs-nav" />
      <ElementCounts tags={["nav"]} />
      <AsFound role="tabs-nav" context="className" />
    </>
  ),
};
