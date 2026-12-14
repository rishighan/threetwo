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
  d({ key: "s.path", type: "path" }),
  d({ key: "s.url", type: "url" }),
  d({ key: "s.secret", type: "secret" }),
  d({ key: "s.num", type: "number" }),
  d({ key: "s.on", type: "boolean" }),
  d({ key: "s.enum", type: "enum", options: [{ value: "a", label: "Alpha" }, { value: "b", label: "Beta" }] }),
  d({ key: "s.dur", type: "duration", apply: "restart" }),
  d({ key: "s.list", type: "list" }),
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

  it("shows secrets as set with Change and never the value", () => {
    const { container } = setup();
    expect(within(row("s.secret")).getByText("set")).toBeInTheDocument();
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

  it("clearing a secret sends null", async () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByRole("button", { name: /Clear s.secret/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ "s.secret": null }));
  });

  it("per-row reset sends null; only for db rows that are not read-only", async () => {
    const { onSave } = setup();
    expect(screen.queryByRole("button", { name: "Reset s.path" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Reset s.ro" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reset s.text" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ "s.text": null }));
  });

  it("Reset group nulls every modified key", async () => {
    const { onSave } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Reset group" }));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith({ "s.text": null, "s.secret": null, "s.num": null }),
    );
  });

  it("shows restart badge, source, and read-only treatment", () => {
    setup();
    expect(within(row("s.dur")).getByText("restart required")).toBeInTheDocument();
    expect(within(row("s.text")).getByText("db")).toBeInTheDocument();
    expect(within(row("s.path")).getByText("env")).toBeInTheDocument();
    expect(within(row("s.url")).getByText("default")).toBeInTheDocument();
    expect(within(row("s.ro")).getByText("read-only")).toBeInTheDocument();
    expect(within(row("s.ro")).queryByRole("textbox")).toBeNull();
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

  it("Test button shows the message, and is hidden without onTest", async () => {
    expect(setup().container.textContent).not.toContain("Test");
  });

  it("Test button displays returned message", async () => {
    const onTest = jest.fn().mockResolvedValue({ ok: true, message: "all good" });
    setup({ onTest });
    fireEvent.click(screen.getByRole("button", { name: "Test" }));
    expect(await screen.findByText("all good")).toBeInTheDocument();
  });
});
