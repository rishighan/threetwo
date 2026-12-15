import type { Meta, StoryObj } from "@storybook/react";
import React, { Suspense, useState } from "react";
import { Button } from "../../primitives";
import { Modal, Popover } from "../proposed/ModalPopover";
import { AsFound, ElementCounts, LiveExisting, Proposal, RoleSummary, Row, auditParameters, proposedBanner } from "./AuditKit";
import PopoverButton from "../../inputs/PopoverButton";
import DatePickerDialog from "../../inputs/DatePicker";

const meta: Meta = { title: "Proposed/ModalPopover", tags: ["proposed"], parameters: auditParameters, decorators: [proposedBanner] };
export default meta;
type Story = StoryObj;

const ModalDemo = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open modal</Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Delete archive?"
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={() => setOpen(false)}>
              Delete
            </Button>
          </>
        }
      >
        This removes the extracted pages. Esc or Cancel closes the dialog; focus stays inside while it is open.
      </Modal>
    </>
  );
};

export const ProposedCanonical: Story = {
  name: "Proposed (canonical)",
  render: () => (
    <>
      <RoleSummary role="modal-popover" />
      <Proposal
        notes={
          <>
            Modal: native <code>&lt;dialog&gt;</code> with <code>showModal()</code> (focus trap, Esc, inert page), overlay
            <code> bg-black/50</code> as in the reconciler drawer, theme-* background. Popover: disclosure button with
            <code> aria-expanded</code>; Esc and outside click close it. The drawer (vaul) and sliding pane stay as they are.
          </>
        }
      >
        <Row label="Modal">
          <ModalDemo />
        </Row>
        <Row label="Popover">
          <Popover trigger="Filters">
            <p>Popover content, e.g. a short form or a menu.</p>
          </Popover>
        </Row>
      </Proposal>
    </>
  ),
};

export const LiveExistingComponents: Story = {
  name: "Live: PopoverButton and DatePicker",
  render: () => (
    <>
      <LiveExisting source="src/client/components/ui/inputs/PopoverButton.tsx" component="PopoverButton" notes="Hover or focus the button to show the tooltip (bg-slate-400 p-2 rounded-md).">
        <Suspense fallback={<p className="text-sm">Loading translations…</p>}>
          <PopoverButton content="Adds this issue to the wanted list" clickHandler={() => undefined} />
        </Suspense>
      </LiveExisting>
      <LiveExisting source="src/client/components/ui/inputs/DatePicker.tsx" component="DatePickerDialog" notes="Calendar popover is bg-slate-400 with inline radius and shadow styles.">
        <DatePickerDialog setter={() => undefined} />
      </LiveExisting>
    </>
  ),
};

export const AsFoundCallSites: Story = {
  name: "As found",
  render: () => (
    <>
      <RoleSummary role="modal-popover" />
      <ElementCounts tags={["SlidingPane", "Drawer.Root", "Drawer.Content", "FocusTrap", "PopoverButton", "DatePickerDialog"]} />
      <AsFound role="modal-popover" context="className" />
    </>
  ),
};
