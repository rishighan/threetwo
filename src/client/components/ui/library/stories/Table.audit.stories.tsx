import type { Meta, StoryObj } from "@storybook/react";
import type { ColumnDef } from "@tanstack/react-table";
import React from "react";
import { Badge } from "../../primitives";
import { Table } from "../proposed/Table";
import { AsFound, ElementCounts, LiveExisting, Proposal, RoleSummary, auditParameters, proposedBanner } from "./AuditKit";
import { T2Table } from "../../data-display/T2Table";

const meta: Meta = { title: "Proposed/Table", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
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

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="table" />
      <Proposal
        notes={
          <>
            T2Table's header and row look, slate-only, with <code>text-xs</code> instead of the arbitrary <code>text-[11px]</code>,
            a caption and <code>scope="col"</code>. T2Table keeps pagination and the sticky header; this is for plain tables.
          </>
        }
      >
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
      </Proposal>
    </>
  ),
};

const columns: ColumnDef<Row>[] = [
  {
    header: "Comic",
    columns: [
      { header: "Title", accessorKey: "title" },
      { header: "Issue", accessorKey: "issue" },
    ],
  },
  { header: "State", columns: [{ header: "Status", accessorKey: "status" }] },
];

export const LiveExistingComponent: Story = {
  name: "Live: T2Table",
  render: () => (
    <LiveExisting source="src/client/components/ui/data-display/T2Table.tsx" component="T2Table" notes="Two-row header, gray/slate mix, pagination buttons with no accessible names.">
      <T2Table sourceData={rows} columns={columns} totalPages={3} />
    </LiveExisting>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="table" />
      <ElementCounts tags={["table", "th", "td", "T2Table"]} />
      <AsFound role="table" context="className" />
    </>
  ),
};

export const AsFoundConstants: Story = {
  name: "As found: constants and maps",
  render: () => <AsFound role="table" context="constant" />,
};
