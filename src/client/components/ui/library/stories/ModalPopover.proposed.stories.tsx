import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { Button } from "../../primitives";
import { Modal, Popover } from "../proposed/ModalPopover";
import { Description, Row, proposedParameters } from "./ProposedKit";

const meta: Meta = { title: "Proposed/ModalPopover", tags: ["proposed"], parameters: proposedParameters };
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

export const Default: Story = {
  render: () => (
    <>
      <Description>
        Content above the page. Modal: native <code>&lt;dialog&gt;</code> with <code>showModal()</code> (focus trap, Esc, inert page).
        Popover: a disclosure button with <code>aria-expanded</code>; Esc and outside click close it.
      </Description>
      <Row label="Modal">
        <ModalDemo />
      </Row>
      <Row label="Popover">
        <Popover trigger="Filters">
          <p>Popover content, e.g. a short form or a menu.</p>
        </Popover>
      </Row>
    </>
  ),
};
