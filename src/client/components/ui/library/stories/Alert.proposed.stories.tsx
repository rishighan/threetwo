import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Alert } from "../proposed/Alert";
import { Description, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/Alert", tags: ["proposed"], parameters: proposedParameters };
export default meta;
type Story = StoryObj;

const tones = ["error", "warning", "info", "success"] as const;

export const Default: Story = {
  render: () => (
    <>
      <Description>
        Inline status message in four tones. Errors and warnings use <code>role="alert"</code>; info and success use <code>role="status"</code>.
        The dismiss button is labelled.
      </Description>
      <div className="space-y-4">
        {tones.map((t) => (
          <Alert key={t} tone={t} title={`${t[0].toUpperCase()}${t.slice(1)} title`} onDismiss={() => undefined}>
            Message text for the {t} tone.
          </Alert>
        ))}
        <Alert tone="info">Without a title or dismiss button.</Alert>
      </div>
    </>
  ),
};
