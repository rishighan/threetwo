import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import type { ISettingDef, ISettingsValuesResponse } from "threetwo-ui-typings";
import { GroupForm } from "../GroupForm";
import { SettingsApiError } from "../api";
import { MASK } from "../logic";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));

const d = (o: Partial<ISettingDef> & { key: string; type: ISettingDef["type"] }): ISettingDef => ({
  group: "G",
  label: o.key,
  apply: "live",
  ...o,
});
const defs: ISettingDef[] = [
  d({ key: "s.text", type: "string" }),
  d({ key: "s.path", type: "path", env: "S_PATH" }),
  d({ key: "s.url", type: "url" }),
  d({ key: "s.secret", type: "secret" }),
  d({ key: "s.num", type: "number" }),
  d({ key: "s.on", type: "boolean" }),
  d({ key: "s.enum", type: "enum", options: [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }] }),
  d({ key: "s.dur", type: "duration", apply: "restart" }),
  d({ key: "s.list", type: "list", itemType: "number" }),
  d({ key: "s.json", type: "json" }),
  d({ key: "s.ro", type: "string", readOnly: true }),
  d({ key: "s.dep", type: "string", dependsOn: { key: "s.on", equals: true } }),
];
const values: ISettingsValuesResponse = {
  version: 7,
  values: {
    "s.text": { value: "hello", source: "db" },
    "s.path": { value: "/x", source: "env" },
    "s.url": { value: "http://a", source: "default" },
    "s.secret": { hasValue: true, source: "db" },
    "s.num": { value: 5, source: "db" },
    "s.on": { value: false, source: "default" },
    "s.enum": { value: "a", source: "default" },
    "s.dur": { value: 1000, source: "default" },
    "s.list": { value: [1, 2], source: "default" },
    "s.json": { value: {}, source: "default" },
    "s.ro": { value: "fixed", source: "env" },
    "s.dep": { value: "d", source: "default" },
  },
};
const setup = (props: Partial<React.ComponentProps<typeof GroupForm>> = {}) => {
  const onSave = jest.fn().mockResolvedValue(undefined);
  const utils = render(<GroupForm defs={defs} values={values} onSave={onSave} {...props} />);
  return { onSave, ...utils };
};
const row = (k: string) => screen.getByTestId(`row-${k}`);

describe("GroupForm", () => {
  it("renders each field type and skips json", () => {
    setup();
    expect((screen.getByLabelText("s.text") as HTMLInputElement).value).toBe("hello");
    expect(screen.getByLabelText("s.path")).toBeInTheDocument();
    expect((screen.getByLabelText("s.url") as HTMLInputElement).type).toBe("url");
    expect((screen.getByLabelText("s.num") as HTMLInputElement).type).toBe("number");
    expect(screen.getByLabelText("s.on")).not.toBeChecked();
    expect((screen.getByLabelText("s.enum") as HTMLSelectElement).value).toBe("a");
    expect((screen.getByLabelText("s.dur") as HTMLInputElement).value).toBe("1000");
    expect((screen.getByLabelText("s.list") as HTMLTextAreaElement).value).toBe("1\n2");
    expect(screen.queryByTestId("row-s.json")).toBeNull();
  });

  it("never leaks a hostile secret value or MASK into the DOM", () => {
    const hostile: ISettingsValuesResponse = {
      ...values,
      values: { ...values.values, "s.secret": { hasValue: true, value: `hunter2${MASK}`, source: "db" } },
    };
    const { container } = render(<GroupForm defs={defs} values={hostile} onSave={jest.fn()} />);
    expect(container.innerHTML).not.toContain("hunter2");
    expect(container.innerHTML).not.toContain(MASK);
  });

  it("shows secrets as set with Change and never the value", () => {
    const { container } = setup();
    expect(within(row("s.secret")).getByText("Set")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Change s.secret/ })).toBeInTheDocument();
    expect(container.innerHTML).not.toContain(MASK);
    expect(container.querySelector("input[type=password]")).toBeNull();
  });

  it("saves only changed keys, including a new secret and numeric list", async () => {
    const { onSave } = setup();
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "bye" } });
    fireEvent.click(screen.getByRole("button", { name: /Change s.secret/ }));
    fireEvent.change(screen.getByLabelText("s.secret"), { target: { value: "pw" } });
    fireEvent.change(screen.getByLabelText("s.list"), { target: { value: "3\n4" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith({ "s.text": "bye", "s.secret": "pw", "s.list": [3, 4] });
  });

  it("an empty Change input never clears a set secret and the placeholder is never sent", async () => {
    const { onSave } = setup();
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "bye" } });
    fireEvent.click(screen.getByRole("button", { name: /Change s.secret/ }));
    expect((screen.getByLabelText("s.secret") as HTMLInputElement).value).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    expect(onSave).toHaveBeenCalledWith({ "s.text": "bye" });
    expect(JSON.stringify(onSave.mock.calls)).not.toContain("Enter new value");
  });

  it("clearing a secret sends null", async () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByRole("button", { name: /Clear s.secret/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ "s.secret": null }));
  });

  it("rows have no per-row Reset buttons, even for db rows", () => {
    setup();
    for (const el of Array.from(document.querySelectorAll("[data-setting-key]"))) {
      expect(within(el as HTMLElement).queryByRole("button", { name: /^Reset / })).toBeNull();
    }
    expect(screen.queryByRole("button", { name: "Reset s.text" })).toBeNull();
    expect(screen.getByRole("button", { name: "Reset group" })).toBeInTheDocument();
  });

  it("number input has no spinner and stays type=number", () => {
    setup();
    const n = within(row("s.num")).getByRole("spinbutton");
    expect(n).toHaveAttribute("type", "number");
    expect(n.className).toContain("[appearance:textfield]");
    expect(n.className).toContain("[&::-webkit-inner-spin-button]:appearance-none");
    expect(n.className).toContain("w-40");
  });

  it("Reset group nulls every modified key", async () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Reset group" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({ "s.text": null, "s.secret": null, "s.num": null }),
    );
  });

  it("shows one restart note, no per-row pill", () => {
    const labelled = defs.map((x) => (x.key === "s.dur" ? { ...x, label: "Timeout" } : x));
    setup({ defs: labelled });
    expect(screen.queryByText("restart required")).toBeNull();
    const notes = screen.getAllByTestId("restart-notice");
    expect(notes).toHaveLength(1);
    expect(notes[0]).toHaveTextContent("Changing Timeout takes effect after the service restarts.");
  });

  it("lists up to 4 restart labels, else first 3 and a count", () => {
    const mk = (n: number) =>
      Array.from({ length: n }, (_, i) => d({ key: `r.${i}`, label: `L${i}`, type: "string", apply: "restart" }));
    const some = (n: number) => [...mk(n), d({ key: "x", label: "X", type: "string" })];
    const { unmount } = setup({ defs: some(4), values: { version: 1, values: {} } });
    expect(screen.getByTestId("restart-notice")).toHaveTextContent("Changing L0, L1, L2, L3 takes effect");
    unmount();
    setup({ defs: some(5), values: { version: 1, values: {} } });
    expect(screen.getByTestId("restart-notice")).toHaveTextContent("Changing L0, L1, L2 and 2 more takes effect");
  });

  it("uses the group wording when every editable row needs a restart", () => {
    setup({
      defs: [d({ key: "a", type: "string", apply: "restart" }), d({ key: "b", type: "string", apply: "restart" }), d({ key: "ro", type: "string", readOnly: true })],
      values: { version: 1, values: {} },
    });
    expect(screen.getByTestId("restart-notice")).toHaveTextContent("Changes to this group take effect after the service restarts.");
  });

  it("shows no restart note when no row needs a restart", () => {
    setup({ defs: [d({ key: "a", type: "string" })], values: { version: 1, values: {} } });
    expect(screen.queryByTestId("restart-notice")).toBeNull();
  });

  it("shows source and read-only treatment", () => {
    setup();
    // Source badge: only env gets one, showing the variable name; db and default render nothing.
    expect(within(row("s.text")).queryByText(/Source:|Saved/)).toBeNull();
    expect(within(row("s.path")).getByTitle(/environment variable S_PATH/)).toHaveTextContent("Source: S_PATH");
    expect(within(row("s.url")).queryByText(/Source:|Saved|From environment|Default/)).toBeNull();
    // Read-only is a disabled control with a tooltip and a screen-reader description, not a repeated badge.
    const ro = row("s.ro");
    expect(within(ro).queryByText("read-only")).toBeNull();
    const control = within(ro).getByRole("textbox") as HTMLInputElement;
    expect(control).toBeDisabled();
    expect(control).toHaveValue("fixed");
    expect(ro.querySelector("[title^='Read-only']")).not.toBeNull();
    expect(control.getAttribute("aria-describedby")).toContain(`${control.id}-ro`);
    expect(within(ro).getByText(/Read-only: this setting can't be changed here/)).toHaveClass("sr-only");
    const label = ro.querySelector("label") as HTMLElement;
    expect(label.getAttribute("for")).toBe(control.id);
  });

  it("disables dependsOn rows when the parent is off, enables when toggled", () => {
    setup();
    expect(screen.getByLabelText("s.dep")).toBeDisabled();
    fireEvent.click(screen.getByLabelText("s.on"));
    expect(screen.getByLabelText("s.dep")).not.toBeDisabled();
  });

  it("maps a 422 onto the right row", async () => {
    const onSave = jest.fn().mockRejectedValue(new SettingsApiError("bad", 422, { errors: { "s.url": "Not a URL" } }));
    setup({ onSave });
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "z" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await within(row("s.url")).findByText("Not a URL")).toBeInTheDocument();
    expect(within(row("s.text")).queryByText("Not a URL")).toBeNull();
  });

  it("on 409 shows conflict, does not call onSave again, and Reload calls onReload", async () => {
    const onSave = jest.fn().mockRejectedValue(new SettingsApiError("conflict", 409, { currentVersion: 9 }));
    const onReload = jest.fn();
    setup({ onSave, onReload });
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "z" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText(/Settings changed elsewhere, reload/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(onReload).toHaveBeenCalled();
  });

  it("hides the Test button without onTest", () => {
    setup();
    expect(screen.queryByRole("button", { name: "Test" })).toBeNull();
  });

  it("Test button displays returned message", async () => {
    const onTest = jest.fn().mockResolvedValue({ ok: true, message: "all good" });
    setup({ onTest });
    fireEvent.click(screen.getByRole("button", { name: "Test" }));
    expect(await screen.findByText("all good")).toBeInTheDocument();
  });

  describe("lists", () => {
    const listDefs = [
      d({ key: "l.ids", type: "list", itemType: "number" }),
      d({ key: "l.strs", type: "list" }),
      d({ key: "l.hubs", type: "list" }),
    ];
    const listValues: ISettingsValuesResponse = {
      version: 1,
      values: {
        "l.ids": { value: [1, 2], source: "db" },
        "l.strs": { value: ["007"], source: "db" },
        "l.hubs": { value: [{ value: "adcs://h", label: "H" }], source: "db" },
      },
    };
    const mount = (onSave = jest.fn().mockResolvedValue(undefined)) => {
      render(<GroupForm defs={listDefs} values={listValues} onSave={onSave} />);
      return onSave;
    };
    it("number list round-trips as numbers", async () => {
      const onSave = mount();
      fireEvent.change(screen.getByLabelText("l.ids"), { target: { value: "3\n4" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      await waitFor(() => expect(onSave).toHaveBeenCalledWith({ "l.ids": [3, 4] }));
    });
    it("rejects non-strict numbers with a row error and does not save", async () => {
      const onSave = mount();
      fireEvent.change(screen.getByLabelText("l.ids"), { target: { value: "1e3" } });
      expect(within(row("l.ids")).getByRole("alert")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      await new Promise((r) => setTimeout(r, 0));
      expect(onSave).not.toHaveBeenCalled();
    });
    it("digit-only string list stays strings", async () => {
      const onSave = mount();
      fireEvent.change(screen.getByLabelText("l.strs"), { target: { value: "007\n12" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      await waitFor(() => expect(onSave).toHaveBeenCalledWith({ "l.strs": ["007", "12"] }));
    });
    it("object list is a read-only summary and never patched", async () => {
      const onSave = mount();
      expect(within(row("l.hubs")).getByText(/1 entries/)).toBeInTheDocument();
      expect(within(row("l.hubs")).queryByRole("textbox")).toBeNull();
      fireEvent.change(screen.getByLabelText("l.strs"), { target: { value: "x" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      await waitFor(() => expect(onSave).toHaveBeenCalledWith({ "l.strs": ["x"] }));
    });
    it("textarea follows new values after a refetch", () => {
      const { rerender } = render(<GroupForm defs={listDefs} values={listValues} onSave={jest.fn()} />);
      fireEvent.change(screen.getAllByLabelText("l.ids")[0], { target: { value: "9" } });
      const next = { ...listValues, version: 2, values: { ...listValues.values, "l.ids": { value: [5, 6], source: "db" as const } } };
      rerender(<GroupForm defs={listDefs} values={next} onSave={jest.fn()} />);
      expect((screen.getAllByLabelText("l.ids")[0] as HTMLTextAreaElement).value).toBe("5\n6");
    });
  });

  it("disables Save while saving so a double click saves once", async () => {
    let done: () => void = () => {};
    const onSave = jest.fn(() => new Promise<void>((r) => { done = r; }));
    setup({ onSave });
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "q" } });
    const btn = screen.getByRole("button", { name: "Save" });
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole("button", { name: "Saving…" })).toBeDisabled();
    done();
    await screen.findByRole("button", { name: "Save" });
  });

  it("clears the typed secret after a successful save", async () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByRole("button", { name: /Change s.secret/ }));
    fireEvent.change(screen.getByLabelText("s.secret"), { target: { value: "pw" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(document.querySelector("input[type=password]")).toBeNull());
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "again" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
    expect(onSave).toHaveBeenLastCalledWith({ "s.text": "again" });
  });

  it("Reload clears the conflict and pending resets, and Save works again", async () => {
    const onSave = jest
      .fn()
      .mockRejectedValueOnce(new SettingsApiError("c", 409, { currentVersion: 9 }))
      .mockResolvedValue(undefined);
    const onReload = jest.fn();
    setup({ onSave, onReload });
    fireEvent.click(screen.getByRole("button", { name: "Reset group" }));
    expect(screen.getAllByText("will reset on save").length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "z" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText(/Settings changed elsewhere/);
    fireEvent.click(screen.getByRole("button", { name: "Reload" }));
    expect(screen.queryByText(/Settings changed elsewhere/)).toBeNull();
    expect(screen.queryByText("will reset on save")).toBeNull();
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "y" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenLastCalledWith({ "s.text": "y" }));
  });

  it("clears the conflict when values.version changes", async () => {
    const onSave = jest.fn().mockRejectedValue(new SettingsApiError("c", 409));
    const { rerender } = render(<GroupForm defs={defs} values={values} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "z" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText(/Settings changed elsewhere/);
    rerender(<GroupForm defs={defs} values={{ ...values, version: 8 }} onSave={onSave} />);
    expect(screen.queryByText(/Settings changed elsewhere/)).toBeNull();
  });

  it("links a 422 error to its input", async () => {
    const onSave = jest.fn().mockRejectedValue(new SettingsApiError("bad", 422, { errors: { "s.url": "Not a URL" } }));
    setup({ onSave });
    fireEvent.change(screen.getByLabelText("s.text"), { target: { value: "z" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText("Not a URL");
    const input = screen.getByLabelText("s.url");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(document.getElementById(input.getAttribute("aria-describedby")!)).toHaveTextContent("Not a URL");
  });
});

describe("GroupForm a11y", () => {
  it("does not mark a valid field as invalid", () => {
    setup();
    const input = screen.getByLabelText("s.url");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
  });
});

describe("GroupForm keys owned by a custom panel", () => {
  const hubsDefs: ISettingDef[] = [
    d({ key: "acquisition.airdcpp.hostname", type: "string", group: "Acquisition/AirDC++" }),
    d({ key: "acquisition.airdcpp.hubs", type: "list", label: "Hubs", group: "Acquisition/AirDC++" }),
  ];
  const mk = (hubs?: unknown): ISettingsValuesResponse => ({
    version: 1,
    values: {
      "acquisition.airdcpp.hostname": { value: "dc", source: "db" },
      "acquisition.airdcpp.hubs": hubs === undefined ? { source: "default" } : { value: hubs, source: "db" },
    },
  });

  it.each([["unset", undefined], ["empty", []]])(
    "hubs (%s) gets no generic field, only a pointer to the Hubs panel",
    async (_label, hubs) => {
      const onSave = jest.fn().mockResolvedValue(undefined);
      render(<GroupForm defs={hubsDefs} values={mk(hubs)} onSave={onSave} />);
      expect(screen.queryByTestId("row-acquisition.airdcpp.hubs")).not.toBeInTheDocument();
      expect(screen.queryByLabelText("Hubs")).not.toBeInTheDocument();
      expect(screen.getByText(/AirDC\+\+ Hubs panel/)).toBeInTheDocument();
      fireEvent.change(screen.getByLabelText("acquisition.airdcpp.hostname"), { target: { value: "dc2" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      await waitFor(() => expect(onSave).toHaveBeenCalled());
      expect(onSave.mock.calls[0][0]).toEqual({ "acquisition.airdcpp.hostname": "dc2" });
    }
  );

  describe("labelByEnv", () => {
    const libDefs: ISettingDef[] = [
      d({ key: "library.comicsDirectory", type: "path", label: "Comics directory", env: "COMICS_DIRECTORY", readOnly: true }),
      d({ key: "library.noEnv", type: "string", label: "No env row" }),
    ];
    const libValues: ISettingsValuesResponse = {
      version: 1,
      values: {
        "library.comicsDirectory": { value: "/comics", source: "env" },
        "library.noEnv": { value: "x", source: "db" },
      },
    };

    it("labels env rows by their env key in monospace, with no env pill and the human label as tooltip", () => {
      render(<GroupForm defs={libDefs} values={libValues} onSave={jest.fn()} labelByEnv />);
      const label = screen.getByText("COMICS_DIRECTORY");
      expect(label).toHaveClass("font-hasklig");
      expect(label).toHaveAttribute("title", "Comics directory");
      expect(screen.getAllByText("COMICS_DIRECTORY")).toHaveLength(1);
      expect(screen.queryByText("Comics directory")).toBeNull();
      expect(screen.queryByText("Source:", { exact: false })).toBeNull();
      expect(within(row("library.comicsDirectory")).queryByText("read-only")).toBeNull();
      expect(screen.getByLabelText("COMICS_DIRECTORY")).toBeDisabled();
      expect(screen.getByLabelText("COMICS_DIRECTORY")).toBeInTheDocument();
      // a row without env keeps its human label
      expect(screen.getByLabelText("No env row")).toBeInTheDocument();
    });

    it("keeps the human label and env pill when not enabled", () => {
      render(<GroupForm defs={libDefs} values={libValues} onSave={jest.fn()} />);
      expect(screen.getByText("Comics directory")).toBeInTheDocument();
      expect(screen.getByText("COMICS_DIRECTORY")).toHaveClass("font-hasklig");
      expect(screen.getByText("Source:", { exact: false })).toBeInTheDocument();
    });

    it("drops the redundant 'Set with' sentence in label-by-env rows only", () => {
      const hd: ISettingDef[] = [
        d({ key: "library.a", type: "string", env: "COMICS_DIRECTORY", help: "Folder. Set with COMICS_DIRECTORY." }),
        d({ key: "library.b", type: "string", env: "USE_POLLING", help: "Set with USE_POLLING." }),
      ];
      const hv: ISettingsValuesResponse = {
        version: 1,
        values: { "library.a": { value: "x", source: "db" }, "library.b": { value: "y", source: "db" } },
      };
      const { unmount } = render(<GroupForm defs={hd} values={hv} onSave={jest.fn()} labelByEnv />);
      expect(screen.queryByText(/Set with/)).toBeNull();
      expect(screen.getByText("Folder.")).toBeInTheDocument();
      unmount();
      render(<GroupForm defs={hd} values={hv} onSave={jest.fn()} />);
      expect(screen.getByText("Folder. Set with COMICS_DIRECTORY.")).toBeInTheDocument();
      expect(screen.getByText("Set with USE_POLLING.")).toBeInTheDocument();
    });
  });
});
