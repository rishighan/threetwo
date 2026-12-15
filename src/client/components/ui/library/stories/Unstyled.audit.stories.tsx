import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { AsFound, RoleSummary, auditParameters, foundationsData } from "./AuditKit";

const meta: Meta = { title: "Audit/Unstyled (finding)", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

export const DeadClasses: Story = {
  name: "Classes that generate no CSS",
  render: () => (
    <>
      <RoleSummary role="unstyled" />
      <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
        Checked against Tailwind's design system loaded from <code>src/app.css</code> (same config as the app). These are mostly
        Bulma-era classes (<code>field</code>, <code>control</code>, <code>tag is-warning</code>, <code>is-size-7</code> …), Font
        Awesome classes, and Tailwind 3 names that do not exist in Tailwind 4 / this config (<code>text-md</code>,
        <code>shadow-outline-blue</code>, <code>font-mono</code>). No component is proposed; the proposal is to drop them when a page is rebuilt.
      </p>
      <h3 className="mb-2 text-sm font-semibold">Every dead token, by number of sites</h3>
      <p className="mb-4 font-hasklig text-xs text-slate-600 dark:text-slate-300">
        {foundationsData.deadTokens.map((t) => `${t.token} (${t.count})`).join(", ")}
      </p>
      <AsFound role="unstyled" />
    </>
  ),
};
