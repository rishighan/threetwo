/** Smoke tests for the approved library components (ui/primitives, ui/forms, ui/foundations). */
import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button, IconButton, PageHeader, SectionHeading, Skeleton, Spinner } from "../../primitives";
import { Field, Input, Select, SourceBadge, TextArea, Toggle, textAreaClassName } from "../../forms";
import * as foundations from "../../foundations";

describe("approved primitives", () => {
  it("renders Button variants, loading and IconButton label", () => {
    const onClick = jest.fn();
    const { rerender } = render(<Button variant="primary" onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(<Button loading>Saving</Button>);
    const b = screen.getByRole("button", { name: "Saving" });
    expect(b).toBeDisabled();
    expect(b).toHaveAttribute("aria-busy", "true");
    // Loading uses the approved Spinner (role="status"), hidden from the button's accessible name.
    expect(b.querySelector('[role="status"]')).not.toBeNull();
    render(<IconButton icon="icon-[solar--close-circle-bold]" label="Close" />);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
  });

  it("renders Spinner status, Skeleton, PageHeader and SectionHeading", () => {
    render(
      <>
        <Spinner label="Loading matches" />
        <Skeleton />
        <PageHeader title="Settings" subtitle="Sub" actions={<Button>Go</Button>} />
        <SectionHeading>Section</SectionHeading>
      </>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Loading matches");
    expect(screen.getByRole("heading", { level: 1, name: "Settings" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2, name: "Section" })).toBeInTheDocument();
  });
});

describe("approved forms", () => {
  it("wires label, help and error to the control", () => {
    render(
      <Field label="Port" required error="Bad port" help="Default 5600">
        {(c) => <Input {...c} />}
      </Field>,
    );
    const input = screen.getByLabelText(/Port/);
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect((input.getAttribute("aria-describedby") ?? "").split(" ")).toHaveLength(2);
  });

  it("source badge: nothing for default/db; env shows the variable name", () => {
    const { container, rerender } = render(<SourceBadge source="default" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<SourceBadge source="db" />);
    expect(container).toBeEmptyDOMElement();
    rerender(<SourceBadge source="env" envKey="COMICVINE_API_KEY" />);
    expect(container).toHaveTextContent("Source: COMICVINE_API_KEY");
    expect(container.firstElementChild?.className).toContain("font-hasklig");
    expect(container.firstElementChild?.className).toContain("text-xs");
    expect(container.firstElementChild).toHaveAttribute("title", "Value comes from the environment variable COMICVINE_API_KEY");
    rerender(<SourceBadge source="env" />);
    expect(container).toHaveTextContent("Source: From environment");
    expect(container.firstElementChild?.className).not.toContain("font-hasklig");
  });

  it("number Input hides spinners but stays type=number", () => {
    render(<Input aria-label="Port" type="number" min={1} />);
    const n = screen.getByLabelText("Port");
    expect(n).toHaveAttribute("type", "number");
    expect(n.className).toContain("[appearance:textfield]");
    expect(n.className).toContain("[&::-webkit-outer-spin-button]:appearance-none");
    render(<Input aria-label="Name" />);
    expect(screen.getByLabelText("Name").className).not.toContain("spin-button");
  });

  it("renders TextArea and Select", () => {
    render(
      <>
        <TextArea aria-label="Notes" />
        <Select aria-label="Protocol" defaultValue="http">
          <option value="http">http</option>
          <option value="https">https</option>
        </Select>
      </>,
    );
    fireEvent.change(screen.getByLabelText("Protocol"), { target: { value: "https" } });
    expect((screen.getByLabelText("Protocol") as HTMLSelectElement).value).toBe("https");
    expect(screen.getByLabelText("Notes").tagName).toBe("TEXTAREA");
    expect(screen.getByLabelText("Notes").className).toBe(textAreaClassName(false));
  });

  it("toggles the switch on click", () => {
    const Demo = () => {
      const [on, setOn] = useState(false);
      return <Toggle aria-label="Watch" checked={on} onChange={setOn} />;
    };
    render(<Demo />);
    const sw = screen.getByRole("switch", { name: "Watch" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    fireEvent.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "true");
  });
});

describe("foundations recipes", () => {
  it("are slate-only (no gray-*) and carry a dark variant for neutrals", () => {
    const all = JSON.stringify(foundations);
    expect(all).not.toMatch(/gray-/);
    expect(foundations.text.primary).toContain("dark:text-white");
    expect(foundations.surface.base).toContain("dark:bg-slate-800");
    expect(foundations.border.base).toContain("dark:border-slate-700");
  });
});
