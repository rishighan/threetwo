import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { AsFound, auditParameters, roleData } from "./AuditKit";

const meta: Meta = { title: "Audit/Uncategorised", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

const Intro = ({ role, what }: { role: "layout" | "text" | "other"; what: string }) => (
  <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
    {roleData(role).total} sites, {roleData(role).distinct} distinct strings. {what} Listed so the catalogue is complete; no component is proposed.
  </p>
);

export const Layout: Story = {
  name: "Layout-only utilities",
  render: () => (
    <>
      <Intro role="layout" what="Only flex/grid/spacing/size/position utilities: page structure, not a visual role." />
      <AsFound role="layout" />
    </>
  ),
};

export const Text: Story = {
  name: "Typography and colour only",
  render: () => (
    <>
      <Intro role="text" what="Text size, weight and colour with no surface: body copy, captions, values." />
      <AsFound role="text" />
    </>
  ),
};

export const Other: Story = {
  name: "No rule matched",
  render: () => (
    <>
      <Intro role="other" what="Did not match any role rule (includes empty className strings and selection-state maps)." />
      <AsFound role="other" />
    </>
  ),
};
