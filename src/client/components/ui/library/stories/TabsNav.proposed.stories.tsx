import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { SideNav, Tabs } from "../proposed/TabsNav";
import { Description, Row, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/TabsNav", tags: ["proposed"], parameters: proposedParameters };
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

export const Default: Story = {
  render: () => (
    <>
      <Description>
        Switch views within a page (Tabs) or between sections (SideNav). Tabs use <code>role="tablist"/"tab"</code>, <code>aria-selected</code>, a roving
        tabindex and Left/Right/Home/End keys. SideNav is a vertical list of buttons with <code>aria-current="page"</code>, nested one level.
      </Description>
      <Row label="Tabs (try the arrow keys)">
        <TabsDemo />
      </Row>
      <Row label="SideNav">
        <SideNavDemo />
      </Row>
    </>
  ),
};
