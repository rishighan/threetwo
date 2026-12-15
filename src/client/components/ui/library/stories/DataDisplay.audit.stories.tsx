import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { LiveExisting, auditParameters, historicalBanner } from "./AuditKit";
import { Canvas } from "../../data-display/Canvas";

const meta: Meta = { title: "Audit/DataDisplay", tags: ["audit"], parameters: auditParameters, decorators: [historicalBanner] };
export default meta;
type Story = StoryObj;

/** Deterministic fake histogram: three smooth humps. */
const hump = (centre: number, height: number) => Array.from({ length: 256 }, (_, i) => Math.round(height * Math.exp(-((i - centre) ** 2) / 1800)));

export const CanvasHistogram: Story = {
  name: "Live: Canvas (colour histogram)",
  render: () => (
    <LiveExisting
      source="src/client/components/ui/data-display/Canvas.tsx"
      notes="Self-contained canvas renderer with no class names, so it has no role in the audit. Shown live for completeness."
    >
      <Canvas data={{ colorHistogramData: { r: hump(80, 900), g: hump(140, 700), b: hump(200, 800), maxBrightness: 120 } }} />
    </LiveExisting>
  ),
};
