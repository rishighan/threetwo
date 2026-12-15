import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Badge } from "../proposed/Badge";
import { Pill } from "../proposed/Pill";
import { Proposal, auditParameters } from "./AuditKit";

const meta: Meta = {
  title: "Library/Proposed/Badge and Pill — when to use which",
  tags: ["proposed"],
  parameters: auditParameters,
};
export default meta;
type Story = StoryObj;

export const WhenToUseWhich: Story = {
  name: "Decision table",
  render: () => (
    <Proposal notes={<>Owner direction: badges are rounded rectangles used with glyphs; pills are fully rounded, for statuses, with a dot or text only.</>}>
      <table className="w-full max-w-3xl text-sm text-slate-700 dark:text-slate-200">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs font-semibold dark:border-slate-700">
            <th className="py-2 pr-4"></th>
            <th className="py-2 pr-4">Badge</th>
            <th className="py-2">Pill</th>
          </tr>
        </thead>
        <tbody className="align-top">
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <td className="py-2 pr-4 font-medium">Shape</td>
            <td className="py-2 pr-4">Rounded rectangle (<code>rounded-md</code>)</td>
            <td className="py-2">Fully rounded (<code>rounded-full</code>)</td>
          </tr>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <td className="py-2 pr-4 font-medium">Conveys</td>
            <td className="py-2 pr-4">Category, label or count</td>
            <td className="py-2">Status (connected, failed, downloading)</td>
          </tr>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <td className="py-2 pr-4 font-medium">Marker</td>
            <td className="py-2 pr-4">Solar bold-duotone glyph (leading or icon-only), optional count</td>
            <td className="py-2">Leading status dot, or text only; never a glyph</td>
          </tr>
          <tr className="border-b border-slate-200 dark:border-slate-700">
            <td className="py-2 pr-4 font-medium">Example</td>
            <td className="py-2 pr-4"><Badge icon="icon-[solar--book-2-bold-duotone]" count={12}>Issues</Badge></td>
            <td className="py-2"><Pill tone="success">Connected</Pill></td>
          </tr>
          <tr>
            <td className="py-2 pr-4 font-medium">Rule of thumb</td>
            <td className="py-2 pr-4">Need a glyph? Use a Badge.</td>
            <td className="py-2">Describing a state? Use a Pill. The text always says the state.</td>
          </tr>
        </tbody>
      </table>
    </Proposal>
  ),
};
