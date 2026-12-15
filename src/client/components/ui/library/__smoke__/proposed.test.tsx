/** Smoke tests for the proposed Badge and Pill (not approved; imported from library/proposed only here). */
import React from "react";
import { render, screen } from "@testing-library/react";
import { Badge } from "../proposed/Badge";
import { Pill } from "../proposed/Pill";

describe("proposed Badge", () => {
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

describe("proposed Pill", () => {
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
