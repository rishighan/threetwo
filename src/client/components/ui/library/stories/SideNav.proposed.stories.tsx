import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { SideNav } from "../proposed/SideNav";
import { Description, Row, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/SideNav", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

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
        Switch between sections (Settings-style): a vertical list of buttons with <code>aria-current="page"</code>, nested one level. Split from the proposed
        TabsNav when its horizontal Tabs were approved (2026-12-16, <code>Components/TabsNav</code>); SideNav is still awaiting review.
      </Description>
      <Row label="SideNav">
        <SideNavDemo />
      </Row>
    </>
  ),
};
