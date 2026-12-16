/** Smoke tests for the approved library components (ui/primitives, ui/forms, ui/foundations). */
import React, { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Alert, SourceMark, Badge, Button, Icon, IconButton, OverlayFooter, OverlayHeader, PageHeader, Pill, SectionHeading, Skeleton, Spinner, TabPanel, Tabs } from "../../primitives";
import { multiSelectClassNames } from "../../forms/MultiSelect";
import { Checkbox, ChoiceChip, DatePickerField, Field, formatPickerDate, Input, MultiSelect, Select, SourceBadge, TextArea, Toggle, textAreaClassName } from "../../forms";
import { StatsCard } from "../../feedback/StatsCard";
import { AlertCard } from "../../feedback/AlertCard";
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

  it("SectionHeading sizes: h2 20px, h3 18px, size=sm 16px (text-base semibold); sizes are unchanged without the prop", () => {
    render(
      <>
        <SectionHeading>Two</SectionHeading>
        <SectionHeading level={3}>Three</SectionHeading>
        <SectionHeading level={3} size="sm">Compact</SectionHeading>
      </>,
    );
    expect(screen.getByRole("heading", { name: "Two" }).className).toMatch(/\btext-xl\b/);
    expect(screen.getByRole("heading", { name: "Three" }).className).toMatch(/\btext-lg\b/);
    const sm = screen.getByRole("heading", { name: "Compact" });
    expect(sm.className).toMatch(/\btext-base\b.*\bfont-semibold\b/);
    expect(sm.className).not.toMatch(/\btext-(lg|xl)\b/);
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

  it("sizes are sm 16, md 20, lg 24, inline 18 and xl 40 (placeholder glyphs)", () => {
    const cls = (size: any) => {
      const { container } = render(<Icon icon="icon-[solar--settings-bold-duotone]" size={size} />);
      return (container.querySelector("i") as HTMLElement).className;
    };
    expect(cls("sm")).toContain("h-4 w-4");
    expect(cls("md")).toContain("h-5 w-5");
    expect(cls("lg")).toContain("h-6 w-6");
    expect(cls("inline")).toContain("h-[18px]");
    expect(cls("xl")).toContain("h-10 w-10");
  });
});

describe("foundations icon style", () => {
  it("documents the Solar bold-duotone rule", () => {
    expect(foundations.iconStyle).toBe("solar--*-bold-duotone");
  });
});

describe("approved Checkbox", () => {
  it("is named by its label and toggles on click and Space", async () => {
    const onChange = jest.fn();
    render(<Checkbox label="Include variants" onChange={onChange} />);
    const box = screen.getByRole("checkbox", { name: "Include variants" });
    await userEvent.click(box);
    expect(box).toBeChecked();
    await userEvent.keyboard(" ");
    expect(box).not.toBeChecked();
    expect(onChange).toHaveBeenCalledTimes(2);
  });
  it("disabled does not toggle", async () => {
    render(<Checkbox label="Archived" disabled />);
    await userEvent.click(screen.getByRole("checkbox", { name: "Archived" }));
    expect(screen.getByRole("checkbox", { name: "Archived" })).not.toBeChecked();
  });
});

describe("approved ChoiceChip", () => {
  it("radio chips form a named group and move with the arrow keys", async () => {
    render(
      <fieldset>
        <legend>Resource</legend>
        <ChoiceChip name="r" label="Volumes" defaultChecked />
        <ChoiceChip name="r" label="Issues" />
      </fieldset>,
    );
    expect(screen.getByRole("group", { name: "Resource" })).toBeInTheDocument();
    const vol = screen.getByRole("radio", { name: "Volumes" });
    vol.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Issues" })).toBeChecked();
    expect(vol).not.toBeChecked();
  });
  it("checkbox chips toggle with Space", async () => {
    render(<ChoiceChip type="checkbox" label="Metron" />);
    const chip = screen.getByRole("checkbox", { name: "Metron" });
    chip.focus();
    await userEvent.keyboard(" ");
    expect(chip).toBeChecked();
  });
  it("has one size: the text-sm chip (no compact size prop)", () => {
    render(<ChoiceChip name="s" label="Default" />);
    expect(screen.getByText("Default").className).toContain("px-3 py-1.5 text-sm");
    expect(screen.getByText("Default").className).not.toMatch(/\btext-xs\b/);
  });
});

describe("arrows are linear in the approved controls", () => {
  it("Select's chevron and MultiSelect's dropdown chevron are alt-arrow-down-linear", () => {
    const sel = render(
      <Select aria-label="Protocol" defaultValue="http">
        <option value="http">http://</option>
      </Select>,
    );
    expect(sel.container.querySelector("i")!.className).toContain("icon-[solar--alt-arrow-down-linear]");
    sel.unmount();
    const { container } = render(<MultiSelect aria-label="Letters" options={[{ value: "a", label: "A" }]} />);
    const icons = Array.from(container.querySelectorAll("i")).map((i) => i.className);
    expect(icons.some((c) => c.includes("icon-[solar--alt-arrow-down-linear]"))).toBe(true);
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("approved MultiSelect", () => {
  const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta" },
  ];
  it("selects and removes values", async () => {
    const onChange = jest.fn();
    render(<MultiSelect aria-label="Letters" options={options} onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Letters" }));
    await userEvent.click(await screen.findByText("Beta"));
    expect(onChange.mock.calls[0][0]).toEqual([options[1]]);
  });
});

describe("approved DatePickerField", () => {
  it("re-syncs the typed text when value changes from outside", () => {
    const { rerender } = render(<DatePickerField value={new Date(2024, 0, 5)} onChange={() => {}} />);
    expect(screen.getByPlaceholderText("yyyy-MM-dd")).toHaveValue("2024-01-05");
    rerender(<DatePickerField value={new Date(2025, 5, 9)} onChange={() => {}} />);
    expect(screen.getByPlaceholderText("yyyy-MM-dd")).toHaveValue("2025-06-09");
    rerender(<DatePickerField value={undefined} onChange={() => {}} />);
    expect(screen.getByPlaceholderText("yyyy-MM-dd")).toHaveValue("");
  });

  it("wires aria-expanded/aria-controls, focuses the calendar on open, and closes on Escape returning focus", () => {
    render(<DatePickerField onChange={() => {}} />);
    const btn = screen.getByRole("button", { name: "Pick a date" });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", { name: "Calendar" });
    expect(btn.getAttribute("aria-controls")).toBe(dialog.id);
    expect(dialog.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document.activeElement as Element, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(btn);
  });

  it("closes on an outside click", () => {
    render(<DatePickerField onChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pick a date" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    act(() => {
      fireEvent.mouseDown(document.body);
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("styles the calendar from house tokens: popover surface, text-sm caption, text-xs weekdays, 32px days, slate today and selected", () => {
    jest.useFakeTimers({ now: new Date(2026, 11, 15) });
    render(<DatePickerField value={new Date(2026, 11, 20)} onChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pick a date" }));
    const dialog = screen.getByRole("dialog");
    for (const c of ["rounded-lg", "border", "bg-white", "dark:bg-slate-800", "shadow-lg", "p-3", "font-sans"]) expect(dialog.className).toContain(c);
    expect(dialog.querySelector('[role="status"]')!.className).toMatch(/text-sm.*font-semibold/);
    expect(dialog.querySelector("th")!.className).toMatch(/text-xs.*text-slate-500/);
    const day = dialog.querySelector("td > button") as HTMLElement;
    expect(day.className).toMatch(/h-8 w-8.*rounded-md/);
    expect(day.className).toContain("focus-visible:ring-2");
    expect(dialog.querySelector("td[data-selected]")!.className).toContain("[&>button]:bg-slate-700");
    expect(dialog.querySelector("td[data-today]")!.className).toContain("ring-slate-400");
    expect(dialog.querySelector("td[data-outside]")!.className).toContain("text-slate-400");
    // no blue, and no react-day-picker stylesheet variables
    expect(dialog.innerHTML).not.toMatch(/blue|--rdp-/);
    jest.useRealTimers();
  });

  it("pages months with approved IconButtons using the allow-listed linear arrows", () => {
    render(<DatePickerField value={new Date(2027, 1, 10)} onChange={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Pick a date" }));
    const dialog = screen.getByRole("dialog");
    const next = screen.getByRole("button", { name: "Go to the Next Month" });
    expect(next.querySelector("i")!.className).toContain("icon-[solar--arrow-right-linear]");
    expect(next.className).toContain("focus-visible:ring-2");
    expect(screen.getByRole("button", { name: "Go to the Previous Month" }).querySelector("i")!.className).toContain("arrow-left-linear");
    expect(dialog.textContent).toContain("February 2027");
    fireEvent.click(next);
    expect(dialog.textContent).toContain("March 2027");
  });
});

describe("approved DatePickerField, picker mode", () => {
  it("is one Button-style trigger with the calendar glyph and a readable date, and no text input", () => {
    render(
      <Field label="Week of">{(c) => <DatePickerField {...c} variant="picker" value={new Date(2026, 11, 9)} onChange={() => {}} />}</Field>,
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByPlaceholderText("yyyy-MM-dd")).toBeNull();
    const btn = screen.getByRole("button", { name: "Week of Wed, Dec 9, 2026" });
    expect(btn).toHaveAttribute("aria-haspopup", "dialog");
    expect(btn).toHaveAttribute("aria-expanded", "false");
    expect(btn.className).toContain("text-sm"); // Button md
    expect(btn.className).toContain("rounded-lg");
    expect(btn.querySelector("i")!.className).toContain("icon-[solar--calendar-bold-duotone]");
    expect(screen.getByLabelText("Week of")).toBe(btn);
    expect(formatPickerDate(new Date(2026, 11, 9))).toBe("Wed, Dec 9, 2026");
  });

  it("reads 'Pick a date' with no value", () => {
    render(<DatePickerField variant="picker" onChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Pick a date" })).toBeInTheDocument();
  });

  it("opens the calendar focused on the chosen day; picking a day calls onChange, closes and returns focus", () => {
    const onChange = jest.fn();
    render(<DatePickerField variant="picker" value={new Date(2026, 11, 9)} onChange={onChange} />);
    const btn = screen.getByRole("button", { name: "Wed, Dec 9, 2026" });
    fireEvent.click(btn);
    const dialog = screen.getByRole("dialog", { name: "Calendar" });
    expect(btn).toHaveAttribute("aria-expanded", "true");
    expect(btn.getAttribute("aria-controls")).toBe(dialog.id);
    expect(document.activeElement!.textContent).toBe("9");
    fireEvent.click(screen.getByRole("button", { name: /December 16th, 2026/ }));
    expect(onChange).toHaveBeenCalledWith(new Date(2026, 11, 16));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(btn);
  });

  it("re-picking the chosen day keeps the date (never clears) and closes", () => {
    const onChange = jest.fn();
    render(<DatePickerField variant="picker" value={new Date(2026, 11, 9)} onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Wed, Dec 9, 2026" }));
    fireEvent.click(screen.getByRole("button", { name: /December 9th, 2026/ }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Escape and an outside click close it; Escape returns focus to the trigger", () => {
    render(<DatePickerField variant="picker" value={new Date(2026, 11, 9)} onChange={() => {}} />);
    const btn = screen.getByRole("button", { name: "Wed, Dec 9, 2026" });
    fireEvent.click(btn);
    fireEvent.keyDown(document.activeElement as Element, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(btn);
    fireEvent.click(btn);
    act(() => {
      fireEvent.mouseDown(document.body);
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("the default mode is still the typeable input", () => {
    render(<DatePickerField onChange={() => {}} />);
    expect(screen.getByPlaceholderText("yyyy-MM-dd")).toBeInTheDocument();
  });
});

describe("approved OverlayHeader and OverlayFooter", () => {
  it("header: eyebrow, h2 title with Close at the far right of the title row, live status line, description", async () => {
    const onClose = jest.fn();
    render(
      <div role="dialog" aria-labelledby="t" aria-describedby="s d">
        <OverlayHeader titleId="t" statusId="s" descriptionId="d" eyebrow="Reconcile metadata" title="Batman #12" status="3 conflicts" description="Pick one value per field." onClose={onClose} />
      </div>,
    );
    const dialog = screen.getByRole("dialog", { name: "Batman #12" });
    expect(dialog).toHaveAccessibleDescription("3 conflicts Pick one value per field.");
    const h2 = screen.getByRole("heading", { level: 2, name: "Batman #12" });
    expect(h2.className).toContain("text-xl");
    expect(h2.className).toContain("font-semibold");
    const close = screen.getByRole("button", { name: "Close" });
    const row = h2.parentElement!;
    expect(row.lastElementChild!.contains(close)).toBe(true);
    expect(close.parentElement!.className).toContain("ml-auto");
    expect(row.previousElementSibling).toHaveTextContent("Reconcile metadata");
    expect(row.previousElementSibling!.className).toContain("uppercase");
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status.className).toContain(foundations.text.muted);
    await userEvent.click(close);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("header: the eyebrow accepts a node (text plus a SourceMark logo) and is announced by aria-describedby", () => {
    render(
      <div role="dialog" aria-labelledby="t" aria-describedby="e">
        <OverlayHeader
          titleId="t"
          eyebrowId="e"
          eyebrow={<span className="inline-flex items-center gap-1.5"><span>Match metadata on</span><SourceMark source="comicvine" size="xs" /></span>}
          title="Batman #12"
          onClose={() => {}}
        />
      </div>,
    );
    const dialog = screen.getByRole("dialog", { name: "Batman #12" });
    // (jsdom's accessible-description computation skips the logo's aria-label; browsers and screen readers include it, so check the pieces)
    expect(dialog).toHaveAccessibleDescription(/^Match metadata on/);
    const eyebrow = document.getElementById("e")!;
    expect(within(eyebrow).getByRole("img", { name: "ComicVine" })).toBeInTheDocument();
    expect(eyebrow.tagName).toBe("P");
    expect(eyebrow.className).toContain("uppercase");
    expect(eyebrow.querySelector('[data-source-mark="comicvine"]')).toHaveAttribute("aria-label", "ComicVine");
  });

  it("header: status colour override, static status, generated title id, custom close name", () => {
    const { rerender } = render(<OverlayHeader title="T" status="2 conflicts" statusColorClassName={foundations.conflictText} onClose={() => {}} />);
    expect(screen.getByRole("status").className).toContain(foundations.conflictText);
    expect(screen.getByRole("status").className).not.toContain(foundations.text.muted);
    expect(screen.getByRole("heading", { level: 2 }).id).not.toBe("");
    rerender(<OverlayHeader title="T" status="Static" statusLive={false} closeLabel="Close panel" onClose={() => {}} />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByText("Static")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close panel" })).toBeInTheDocument();
  });

  it("footer: pinned; tertiary on the left; status then Save, Cancel grouped on the right", () => {
    const { container } = render(
      <OverlayFooter start={<Button variant="ghost">Reset to saved</Button>} status="Saved">
        <Button variant="primary">Save</Button>
        <Button>Cancel</Button>
      </OverlayFooter>,
    );
    expect((container.firstChild as HTMLElement).className).toMatch(/\bsticky\b.*\bbottom-0\b/);
    const buttons = screen.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Reset to saved", "Save", "Cancel"]);
    const right = buttons[1].parentElement!;
    expect(right.className).toContain("ml-auto");
    expect(right.contains(buttons[0])).toBe(false);
    expect(right.firstElementChild).toHaveTextContent("Saved");
  });
});

describe("SourceMark (shared)", () => {
  it("shows ComicVine by its real logo mark, not a glyph", () => {
    const { container } = render(<SourceMark source="comicvine" size="sm" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute("role", "img");
    expect(el).toHaveAttribute("aria-label", "ComicVine");
    expect(el.querySelector("i")).toBeNull();
  });

  it("sizes: xs is 16px high, sm 20px, md 24px (width follows the mark's aspect)", () => {
    for (const [size, h] of [["xs", 16], ["sm", 20], ["md", 24]] as const) {
      const { container, unmount } = render(<SourceMark source="comicvine" size={size} />);
      const el = container.firstElementChild as HTMLElement;
      expect(el.style.height).toBe(`${h}px`);
      expect(el).toHaveAttribute("data-mark-size", size);
      unmount();
    }
  });
});

describe("banner dismiss (owner 2026-12-16: bigger)", () => {
  it("IconButton md is a 24px glyph in a 36px target with a focus ring; sm is unchanged", () => {
    const { rerender } = render(<IconButton icon="icon-[solar--close-circle-bold-duotone]" label="Dismiss" size="md" />);
    const md = screen.getByRole("button", { name: "Dismiss" });
    expect(md.className).toContain("p-1.5");
    expect(md.querySelector("i")!.className).toContain("h-6 w-6");
    expect(md.className).toContain("focus-visible:ring-2");
    rerender(<IconButton icon="icon-[solar--close-circle-bold-duotone]" label="Dismiss" />);
    const sm = screen.getByRole("button", { name: "Dismiss" });
    expect(sm.querySelector("i")!.className).toContain("h-5 w-5");
    expect(sm.className).toContain("text-slate-400");
  });

  it("colorClassName replaces the default colours", () => {
    render(<IconButton icon="icon-[solar--close-circle-bold-duotone]" label="Dismiss" colorClassName={foundations.bannerDismiss.danger} />);
    const b = screen.getByRole("button", { name: "Dismiss" });
    expect(b.className).toContain("text-red-800");
    expect(b.className).toContain("hover:bg-current/10");
    expect(b.className).not.toContain("text-slate-400");
  });

  it("AlertCard and the Alert dismiss with a large IconButton named Dismiss", () => {
    const onDismiss = jest.fn();
    render(
      <>
        <AlertCard variant="error" title="Import Error" onDismiss={onDismiss}>x</AlertCard>
        <Alert tone="warning" onDismiss={onDismiss}>y</Alert>
      </>,
    );
    const buttons = screen.getAllByRole("button", { name: "Dismiss" });
    expect(buttons).toHaveLength(2);
    for (const b of buttons) {
      expect(b.querySelector("i")!.className).toContain("h-6 w-6");
      expect(b.querySelector("i")!.className).toContain("close-circle-bold-duotone");
    }
    expect(buttons[0].className).toContain("text-red-800");
    expect(buttons[1].className).toContain("text-amber-800");
    buttons[0].click();
    expect(onDismiss).toHaveBeenCalled();
  });
});

describe("type scale: stat number", () => {
  it("type.stat is text-4xl semibold tabular-nums and StatsCard uses it", () => {
    expect(foundations.type.stat).toBe("text-4xl font-semibold tabular-nums");
    render(<StatsCard value={42} label="imported" />);
    expect(screen.getByText("42").className).toContain(foundations.type.stat);
  });
});

describe("approved Alert", () => {
  it("uses foundations.status per tone, role alert for danger/warning and status for info/success", () => {
    const { rerender } = render(<Alert tone="danger" title="Failed">Could not load</Alert>);
    const el = screen.getByRole("alert");
    expect(el.className).toContain(foundations.status.danger);
    expect(el).toHaveTextContent("FailedCould not load");
    rerender(<Alert tone="warning">w</Alert>);
    expect(screen.getByRole("alert").className).toContain(foundations.status.warning);
    rerender(<Alert tone="info">i</Alert>);
    expect(screen.getByRole("status").className).toContain(foundations.status.info);
    rerender(<Alert tone="success">s</Alert>);
    expect(screen.getByRole("status").className).toContain(foundations.status.success);
  });

  it("shows an action and a Dismiss button only when given", () => {
    const onDismiss = jest.fn();
    const { rerender } = render(<Alert tone="info">x</Alert>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<Alert tone="danger" action={<Button>Retry</Button>} onDismiss={onDismiss}>x</Alert>);
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

describe("approved TabsNav (Tabs + TabPanel)", () => {
  const tabs = [
    { id: "a", label: "Metadata", icon: "icon-[solar--book-2-bold-duotone]" },
    { id: "b", label: "Archive" },
    { id: "c", label: "Downloads", count: 3, testId: "tab-downloads" },
  ];
  const Demo = ({ activation, onChange }: { activation?: "auto" | "manual"; onChange?: (id: string) => void }) => {
    const [active, setActive] = useState("a");
    return (
      <>
        <Tabs tabs={tabs} active={active} onChange={(id) => { onChange?.(id); setActive(id); }} label="Sections" panelIdPrefix="p" activation={activation} />
        {tabs.map((t) => (
          <TabPanel key={t.id} id={t.id} panelIdPrefix="p" selected={t.id === active}>
            {t.id === active ? `Panel ${t.label}` : null}
          </TabPanel>
        ))}
      </>
    );
  };

  it("is a named tablist of tabs with aria-selected, aria-controls and a roving tabindex; panels are labelled by their tab", () => {
    render(<Demo />);
    const list = screen.getByRole("tablist", { name: "Sections" });
    const all = within(list).getAllByRole("tab");
    expect(all.map((t) => t.getAttribute("aria-selected"))).toEqual(["true", "false", "false"]);
    expect(all.map((t) => t.tabIndex)).toEqual([0, -1, -1]);
    const panel = screen.getByRole("tabpanel", { name: "Metadata" });
    expect(all[0].getAttribute("aria-controls")).toBe(panel.id);
    expect(panel).toHaveTextContent("Panel Metadata");
    expect(all[0].querySelector("i")!.className).toContain("h-5 w-5");
    expect(screen.getByTestId("tab-downloads")).toHaveTextContent("Downloads3");
    expect(all[0].className).toContain("border-slate-800");
  });

  it("auto activation: Right / Left wrap, Home / End jump, and each selects", () => {
    render(<Demo />);
    const [a, b, c] = screen.getAllByRole("tab");
    act(() => a.focus());
    fireEvent.keyDown(a, { key: "ArrowLeft" });
    expect(c).toHaveFocus();
    expect(c).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(c, { key: "ArrowRight" });
    expect(a).toHaveFocus();
    fireEvent.keyDown(a, { key: "End" });
    expect(c).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(c, { key: "Home" });
    expect(a).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(b).toHaveAttribute("aria-selected", "true");
    expect(b.tabIndex).toBe(0);
  });

  it("manual activation: arrows move focus only; a click (Enter / Space on a button) selects", () => {
    const onChange = jest.fn();
    render(<Demo activation="manual" onChange={onChange} />);
    const [a, b] = screen.getAllByRole("tab");
    act(() => a.focus());
    fireEvent.keyDown(a, { key: "ArrowRight" });
    expect(b).toHaveFocus();
    expect(a).toHaveAttribute("aria-selected", "true");
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(b);
    expect(onChange).toHaveBeenCalledWith("b");
    expect(b).toHaveAttribute("aria-selected", "true");
  });

  it("the proposal is gone: SideNav stays proposed, Tabs are only in ui/primitives", () => {
    const fs = require("fs");
    const path = require("path");
    expect(fs.existsSync(path.resolve(__dirname, "../proposed/TabsNav.tsx"))).toBe(false);
    expect(fs.existsSync(path.resolve(__dirname, "../proposed/SideNav.tsx"))).toBe(true);
  });
});

describe("react-select menu colours stay quiet", () => {
  it("the selected option and the tags never use a pale slab in dark mode", () => {
    const cn = multiSelectClassNames<unknown>(false, { compact: true });
    const selected = cn.option!({ isSelected: true, isFocused: false } as never);
    const focused = cn.option!({ isSelected: false, isFocused: true } as never);
    expect(selected).toContain("dark:bg-slate-600");
    expect(selected).not.toMatch(/dark:bg-slate-(300|400)|bg-slate-700 /);
    expect(focused).toContain("dark:bg-slate-700");
    expect(cn.multiValue!({} as never)).not.toMatch(/dark:bg-slate-(300|400)/);
  });

  it("the empty (placeholder) state is muted but readable: slate-500 on light, slate-400 on dark", () => {
    const placeholder = multiSelectClassNames<unknown>(false, { compact: true }).placeholder!({} as never);
    expect(placeholder).toBe("text-slate-500 dark:text-slate-400");
  });
});
