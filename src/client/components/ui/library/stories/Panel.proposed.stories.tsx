import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button } from "../../primitives";
import { Panel } from "../proposed/Panel";
import { Description, Row, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/Panel", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

export const Default: Story = {
  render: () => (
    <>
      <Description>
        A bordered surface grouping related content, with an optional header (title and actions), a footer, and a <code>state</code> that uses the{" "}
        <code>card-*</code> tokens.
      </Description>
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
      <Row label="state">
        {(["wanted", "missing", "scraped", "imported", "uncompressed", "delete", "info"] as const).map((s) => (
          <div key={s} className="w-40">
            <Panel state={s} title={s}>
              card-{s}
            </Panel>
          </div>
        ))}
      </Row>
    </>
  ),
};
