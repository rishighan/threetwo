import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, OverlayFooter } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/OverlayFooter",
  component: OverlayFooter,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro:
        "The pinned action bar of a drawer or a modal: it sits outside the scrolling body (`sticky bottom-0`, top hairline, page surface). The left slot holds one tertiary action (ghost Button, e.g. \"Reset to saved\"); the right group holds an optional short status and the actions in the project's order, primary first: Save, then Cancel. A drawer and a modal use the same footer; only the container's width and position differ.",
      useWhen: [
        "The bottom of any drawer or modal with actions.",
        "`start` for an action that undoes or resets rather than completes (ghost Button).",
        "Give the primary Button `aria-describedby` the header's status line when the status explains why it is disabled.",
      ],
      dont: [
        "Don't put Cancel before Save; the order is Save, then Cancel.",
        "Don't put more than one action in `start`.",
        "Don't repeat the header's status line here.",
        "Don't place the footer inside the scrolling body.",
      ],
    }),
  ),
} satisfies Meta<typeof OverlayFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <OverlayFooter {...args} start={<Button variant="ghost">Reset to saved</Button>}>
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
    </OverlayFooter>
  ),
};

export const ActionsOnly: Story = {
  render: () => (
    <OverlayFooter>
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
    </OverlayFooter>
  ),
};

export const WithStatus: Story = {
  render: () => (
    <OverlayFooter status="Saved 2 minutes ago">
      <Button variant="primary">Save</Button>
      <Button>Cancel</Button>
    </OverlayFooter>
  ),
};
