import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Pill } from "../../primitives";
import { Proposal, Row, auditParameters, historicalBanner } from "./AuditKit";

const meta: Meta = { title: "Audit/Pill", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

const items = [
  ["neutral", "Idle"],
  ["info", "Queued"],
  ["success", "Connected"],
  ["warning", "Degraded"],
  ["danger", "Failed"],
] as const;

export const ProposedCanonical: Story = {
  name: "Approved (canonical)",
  render: () => (
    <Proposal approved
      notes={
        <>
          A fully rounded (<code>rounded-full</code>) status marker. Either a leading dot or text only; no icon prop (use a Badge
          for glyphs). The dot is <code>aria-hidden</code> and the text carries the meaning, so status is never colour-only.{" "}
          <code>pulse</code> marks a live state and animates only under <code>motion-safe:</code>.
        </>
      }
    >
      <Row label="With dot">
        {items.map(([t, l]) => (
          <Pill key={t} tone={t}>{l}</Pill>
        ))}
      </Row>
      <Row label="Dark mode (softened tones on a dark surface)">
        <div className="dark flex flex-wrap gap-2 rounded-lg bg-slate-800 p-3">
          {(["neutral", "info", "success", "warning", "danger"] as const).map((t) => (
            <Pill key={t} tone={t}>{t}</Pill>
          ))}
        </div>
      </Row>
      <Row label="Text only">
        {items.map(([t, l]) => (
          <Pill key={t} tone={t} dot={false}>{l}</Pill>
        ))}
      </Row>
      <Row label="Pulse (live / in progress; static when reduced motion is requested)">
        <Pill tone="info" pulse>Downloading</Pill>
        <Pill tone="success" pulse>Live</Pill>
        <Pill tone="warning" pulse>Retrying</Pill>
      </Row>
      <Row label="Next to a heading">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
          Prowlarr <Pill tone="success">Connected</Pill>
        </h3>
      </Row>
      <Row label="In a table row">
        <table className="w-full max-w-lg text-sm text-slate-700 dark:text-slate-200">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs font-semibold dark:border-slate-700">
              <th className="py-2">Service</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {items.map(([t, l]) => (
              <tr key={t} className="border-b border-slate-200 dark:border-slate-700">
                <td className="py-2">Service {t}</td>
                <td className="py-2"><Pill tone={t}>{l}</Pill></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Row>
    </Proposal>
  ),
};
