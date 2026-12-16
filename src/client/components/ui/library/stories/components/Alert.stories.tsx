import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Alert, Button } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/Alert",
  component: Alert,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro: "A status banner in four tones (danger, warning, info, success) from `foundations.status`: a tone glyph, an optional title, the message, an optional action and an optional dismiss. Danger and warning use `role=\"alert\"`; info and success use `role=\"status\"`. The dismiss is the larger `IconButton` (36px target, name \"Dismiss\") in the banner's text colour.",
      useWhen: [
        "A message about the page or a form as a whole: a failed load, a save error, a restart notice, a test result.",
        "`action` for one control that fixes the problem (Retry).",
        "`onDismiss` only when the message can be safely hidden.",
      ],
      dont: [
        "Don't hand-roll a banner from `foundations.status` classes; use Alert.",
        "Don't use an Alert for a state of a single item or a count; that is a Pill or a Badge.",
        "Don't put long forms or several actions inside an Alert.",
        "Don't make a dismiss button of your own; Alert's is the approved IconButton.",
      ],
    }),
  ),
  argTypes: { tone: { control: "select", options: ["danger", "warning", "info", "success"] } },
  args: { tone: "info", children: "Changes to this group take effect after the service restarts." },
} satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const tones = ["danger", "warning", "info", "success"] as const;

export const Tones: Story = {
  render: () => (
    <div className="space-y-4">
      {tones.map((t) => (
        <Alert key={t} tone={t} title={`${t[0].toUpperCase()}${t.slice(1)} title`} onDismiss={() => undefined}>
          Message text for the {t} tone.
        </Alert>
      ))}
      <Alert tone="info">Without a title or dismiss button.</Alert>
    </div>
  ),
};

export const WithAction: Story = {
  render: () => (
    <Alert tone="danger" action={<Button size="sm" variant="secondary">Retry</Button>}>
      Could not load the service statuses.
    </Alert>
  ),
};
