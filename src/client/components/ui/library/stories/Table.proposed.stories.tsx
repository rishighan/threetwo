import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Badge } from "../../primitives";
import { Table } from "../proposed/Table";
import { Description, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/Table", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

interface Row {
  id: string;
  title: string;
  issue: string;
  status: "Imported" | "Wanted" | "Missing";
}
const rows: Row[] = [
  { id: "1", title: "Fantastic Four", issue: "143", status: "Imported" },
  { id: "2", title: "Batman Annual", issue: "2", status: "Wanted" },
  { id: "3", title: "Saga", issue: "54", status: "Missing" },
];
const tone = { Imported: "success", Wanted: "warning", Missing: "danger" } as const;

export const Default: Story = {
  render: () => (
    <>
      <Description>
        Rows of records with column headers: slate-only, <code>text-xs</code> headers, a caption and <code>scope="col"</code>. For plain tables; paginated
        tables use T2Table.
      </Description>
      <div className="space-y-4">
        <Table
          caption="Library (sample)"
          rows={rows}
          getRowKey={(r) => r.id}
          columns={[
            { key: "title", header: "Title", render: (r) => r.title },
            { key: "issue", header: "Issue", render: (r) => `#${r.issue}`, align: "right" },
            { key: "status", header: "Status", render: (r) => <Badge tone={tone[r.status]}>{r.status}</Badge> },
          ]}
        />
        <Table caption="Empty table" captionHidden rows={[] as Row[]} getRowKey={(r) => r.id} empty="No comics yet" columns={[{ key: "title", header: "Title", render: (r) => r.title }]} />
      </div>
    </>
  ),
};
