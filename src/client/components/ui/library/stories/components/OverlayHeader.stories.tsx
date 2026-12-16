import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Button, OverlayFooter, OverlayHeader } from "../../../primitives";
import { conflictText } from "../../../foundations";
import { approvedMeta, usage } from "../DocsText";

const meta = {
  title: "Components/OverlayHeader",
  component: OverlayHeader,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro:
        "The title zone of a drawer or a modal, in reading order: an optional uppercase eyebrow (text-xs muted), the title (`h2`, text-xl semibold, via SectionHeading) with Close (IconButton, accessible name \"Close\") at the far right of the same row, then an optional status line (text-sm muted; a polite live region by default) and an optional description. A drawer and a modal use the same header; only the container's width and position differ.",
      useWhen: [
        "The top of any drawer, side panel or modal that has a title.",
        "`eyebrow` to say what kind of task the overlay is (\"Reconcile metadata\") when the title is the object's name.",
        "`status` for one short line of changing state (\"3 conflicts\", \"Ready to save\"); `statusLive={false}` when it does not change.",
        "Point the container's `aria-labelledby` at `titleId` and its `aria-describedby` at `statusId` or `descriptionId`.",
      ],
      dont: [
        "Don't put actions other than Close in the header; Save, Cancel and Reset belong to the OverlayFooter.",
        "Don't place Close on the left or in a separate top bar.",
        "Don't add a second status line in the footer; the header's line is the only one.",
        "Don't use it for popovers without a title (calendars, tooltips).",
      ],
    }),
  ),
  args: { title: "Batman #12", eyebrow: "Reconcile metadata", status: "Ready to save", onClose: () => undefined },
} satisfies Meta<typeof OverlayHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithConflictStatus: Story = {
  args: { status: "3 conflicts", statusColorClassName: conflictText },
};

export const TitleAndDescription: Story = {
  args: { eyebrow: undefined, status: undefined, title: "Delete archive?", description: "This removes the extracted pages." },
};

/** A drawer and a modal share the header and footer; only width and position differ. Static frames, no backdrop. */
export const DrawerAndModal: Story = {
  render: () => (
    <div className="flex flex-col gap-6">
      <div className="flex h-72 flex-col overflow-hidden rounded-lg border border-slate-200 bg-theme-light-bg dark:border-slate-700 dark:bg-theme-dark-bg" role="dialog" aria-labelledby="sb-drawer-title" aria-describedby="sb-drawer-status">
        <OverlayHeader titleId="sb-drawer-title" statusId="sb-drawer-status" eyebrow="Reconcile metadata" title="Batman #12" status="Ready to save" onClose={() => undefined} maxWidthClassName="max-w-6xl" />
        <div className="flex-1 overflow-y-auto px-6 py-4 text-sm">Scrolling body.</div>
        <OverlayFooter maxWidthClassName="max-w-6xl" start={<Button variant="ghost">Reset to saved</Button>}>
          <Button variant="primary">Save</Button>
          <Button>Cancel</Button>
        </OverlayFooter>
      </div>
      <div className="mx-auto flex w-full max-w-lg flex-col overflow-hidden rounded-lg border border-slate-200 bg-theme-light-bg shadow-xl dark:border-slate-700 dark:bg-theme-dark-bg" role="dialog" aria-labelledby="sb-modal-title" aria-describedby="sb-modal-desc">
        <OverlayHeader titleId="sb-modal-title" descriptionId="sb-modal-desc" title="Delete archive?" description="This removes the extracted pages." onClose={() => undefined} />
        <OverlayFooter>
          <Button variant="danger">Delete</Button>
          <Button>Cancel</Button>
        </OverlayFooter>
      </div>
    </div>
  ),
};
