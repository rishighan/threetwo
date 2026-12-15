import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Badge } from "../../primitives";
import { AsFound, ElementCounts, Proposal, RoleSummary, Row, auditParameters, historicalBanner } from "./AuditKit";

const meta: Meta = { title: "Audit/Badge", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

const tones = ["neutral", "info", "success", "warning", "danger"] as const;

export const ProposedCanonical: Story = {
  name: "Approved (canonical)",
  render: () => (
    <>
      <RoleSummary role="badge" />
      <Proposal approved
        notes={
          <>
            A rounded <strong>rectangle</strong> (<code>rounded-md px-2 py-1 text-xs font-medium</code> with an 18px glyph; <code>size="sm"</code> is the compact form for dense table cells and field headers) designed to be used
            WITH a Solar bold-duotone glyph: leading icon, icon-only (requires <code>label</code>) and optional trailing count.
            Five tones from the foundations status colours; two emphases, <code>soft</code> (default) and <code>solid</code>.
            Statuses use Pill instead.
          </>
        }
      >
        <Row label="Soft (default), with leading glyph">
          {tones.map((t) => (
            <Badge key={t} tone={t} icon="icon-[solar--tag-bold-duotone]">{t}</Badge>
          ))}
        </Row>
        <Row label="Sizes: md (default) and sm (compact)">
          <Badge icon="icon-[solar--file-bold-duotone]">md</Badge>
          <Badge size="sm" icon="icon-[solar--file-bold-duotone]">sm</Badge>
          <Badge icon="icon-[solar--bell-bold-duotone]" label="md icon-only" />
          <Badge size="sm" icon="icon-[solar--bell-bold-duotone]" label="sm icon-only" />
        </Row>
        <Row label="Dark mode (soft tones on a dark surface)">
          <div className="dark flex flex-wrap gap-2 rounded-lg bg-slate-800 p-3">
            {tones.map((t) => (
              <Badge key={t} tone={t} icon="icon-[solar--tag-bold-duotone]">{t}</Badge>
            ))}
          </div>
        </Row>
        <Row label="Solid">
          {tones.map((t) => (
            <Badge key={t} tone={t} emphasis="solid" icon="icon-[solar--tag-bold-duotone]">{t}</Badge>
          ))}
        </Row>
        <Row label="Text only">
          <Badge>Neutral</Badge>
          <Badge tone="info" emphasis="solid">New</Badge>
        </Row>
        <Row label="Icon-only (label required)">
          {tones.map((t) => (
            <Badge key={t} tone={t} icon="icon-[solar--bell-bold-duotone]" label={`${t} notification`} />
          ))}
          <Badge tone="danger" emphasis="solid" icon="icon-[solar--danger-triangle-bold-duotone]" label="Needs attention" />
        </Row>
        <Row label="With count">
          <Badge icon="icon-[solar--book-2-bold-duotone]" count={12}>Issues</Badge>
          <Badge tone="warning" icon="icon-[solar--download-minimalistic-bold-duotone]" count={3}>Wanted</Badge>
          <Badge tone="danger" emphasis="solid" icon="icon-[solar--bell-bold-duotone]" count={99}>Alerts</Badge>
        </Row>
        <Row label="Long text wraps inside a narrow container">
          <div className="w-44">
            <Badge tone="info" icon="icon-[solar--tag-bold-duotone]">
              A very long category label that has to wrap rather than overflow its container
            </Badge>
          </div>
        </Row>
        <Row label="In a sentence">
          <p className="text-sm text-slate-700 dark:text-slate-200">
            This volume is tagged <Badge icon="icon-[solar--tag-bold-duotone]">Variant cover</Badge> and has{" "}
            <Badge tone="info" icon="icon-[solar--book-2-bold-duotone]" count={4}>Issues</Badge> waiting in the library.
          </p>
        </Row>
      </Proposal>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="badge" />
      <ElementCounts tags={["Badge", "SourceBadge", "SourceKey"]} />
      <AsFound role="badge" context="className" />
    </>
  ),
};

export const AsFoundConstants: Story = {
  name: "As found: constants and maps",
  render: () => <AsFound role="badge" context="constant" />,
};
