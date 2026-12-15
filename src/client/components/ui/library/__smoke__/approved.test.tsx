/** Smoke tests for the approved library components (ui/primitives, ui/forms, ui/foundations). */
import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { Badge, Button, Icon, IconButton, PageHeader, Pill, SectionHeading, Skeleton, Spinner } from "../../primitives";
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

  it("keeps sm buttons a constant height with a glyph, without one and while loading; md is unchanged", () => {
    const { rerender } = render(<Button size="sm">Go</Button>);
    expect(screen.getByRole("button").className).toContain("leading-[18px]");
    rerender(<Button size="sm" icon="icon-[solar--add-square-bold-duotone]">Go</Button>);
    expect(screen.getByRole("button").className).toContain("leading-[18px]");
    rerender(<Button size="sm" loading>Go</Button>);
    const loading = screen.getByRole("button");
    expect(loading.className).toContain("leading-[18px]");
    expect(loading.querySelector('[aria-hidden="true"]')!.className).toContain("h-[18px]");
    rerender(<Button size="md">Go</Button>);
    expect(screen.getByRole("button").className).not.toContain("leading-[18px]");
    expect(screen.getByRole("button").className).toContain("px-3.5 py-2 text-sm");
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
    expect(container.querySelector(".font-hasklig")).toHaveTextContent("COMICVINE_API_KEY");
    expect(container.querySelector(".rounded-md")?.className).toContain("text-xs");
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

describe("approved Badge", () => {
  it("is a rounded rectangle with a decorative leading glyph and a count", () => {
    render(<Badge icon="icon-[solar--book-2-bold-duotone]" count={12}>Issues</Badge>);
    const el = screen.getByText("Issues").parentElement as HTMLElement;
    expect(el.className).toContain("rounded-md");
    expect(el.className).not.toContain("rounded-full");
    expect(el.querySelector("i")).toHaveAttribute("aria-hidden", "true");
    expect(el).toHaveTextContent("Issues12");
  });

  it("icon-only badge is announced via its label", () => {
    render(<Badge icon="icon-[solar--bell-bold-duotone]" label="3 alerts" />);
    expect(screen.getByRole("img", { name: "3 alerts" })).toBeInTheDocument();
  });

  it("warns in development when an icon-only badge has no label", () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    // @ts-expect-error label is required without children (type-level guard)
    render(<Badge icon="icon-[solar--bell-bold-duotone]" />);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it("solid emphasis differs from soft", () => {
    render(<><Badge tone="danger">a</Badge><Badge tone="danger" emphasis="solid">b</Badge></>);
    expect(screen.getByText("a").parentElement?.className).toContain("bg-red-100");
    expect(screen.getByText("b").parentElement?.className).toContain("bg-red-700");
  });
});

describe("approved Pill", () => {
  it("is fully rounded with an aria-hidden dot and visible text", () => {
    render(<Pill tone="success">Connected</Pill>);
    const el = screen.getByText("Connected").parentElement as HTMLElement;
    expect(el.className).toContain("rounded-full");
    const dot = el.querySelector('[aria-hidden="true"]') as HTMLElement;
    expect(dot.className).toContain("bg-green-500");
    expect(dot).toBeEmptyDOMElement();
    // Meaning lives in the text, not colour alone.
    expect(el.textContent).toBe("Connected");
  });

  it("text-only form has no dot; pulse is motion-safe", () => {
    const { container, rerender } = render(<Pill dot={false}>Idle</Pill>);
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
    rerender(<Pill tone="info" pulse>Downloading</Pill>);
    expect(container.querySelector('[aria-hidden="true"]')?.className).toContain("motion-safe:animate-pulse");
  });

  it("maps tones to dot colours", () => {
    const map = { neutral: "slate-400", info: "blue-500", success: "green-500", warning: "amber-500", danger: "red-500" } as const;
    for (const [tone, c] of Object.entries(map)) {
      const { container, unmount } = render(<Pill tone={tone as keyof typeof map}>x</Pill>);
      expect(container.querySelector('[aria-hidden="true"]')?.className).toContain(`bg-${c}`);
      unmount();
    }
  });
});

describe("approved Icon", () => {
  it("is decorative by default and announced when labelled", () => {
    const { container, rerender } = render(<Icon icon="icon-[solar--settings-bold-duotone]" size="lg" />);
    const el = container.querySelector("i") as HTMLElement;
    expect(el).toHaveAttribute("aria-hidden", "true");
    expect(el.className).toContain("icon-[solar--settings-bold-duotone]");
    expect(el.className).toContain("h-6");
    rerender(<Icon icon="icon-[solar--check-circle-bold-duotone]" label="Matched" />);
    expect(screen.getByRole("img", { name: "Matched" })).toBeInTheDocument();
  });
});

describe("foundations icon style", () => {
  it("documents the Solar bold-duotone rule", () => {
    expect(foundations.iconStyle).toBe("solar--*-bold-duotone");
  });
});
