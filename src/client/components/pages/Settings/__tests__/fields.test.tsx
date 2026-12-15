import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import type { ISettingDef, ISettingsValuesResponse } from "threetwo-ui-typings";
import { a11y } from "../fields/types";
import { ToggleField } from "../fields/ToggleField";
import { DurationField } from "../fields/DurationField";
import { SecretField } from "../fields/SecretField";
import { GroupForm } from "../GroupForm";
import { SettingsApiError } from "../api";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));

const def = (o: Partial<ISettingDef> & { key: string; type: ISettingDef["type"] }): ISettingDef => ({
  group: "G",
  label: o.key,
  apply: "live",
  ...o,
});

describe("a11y()", () => {
  it("adds nothing for a valid field with nothing to describe it", () => {
    expect(a11y()).toEqual({});
  });
  it("points at help without marking the control invalid", () => {
    expect(a11y(undefined, "h")).toEqual({ "aria-describedby": "h" });
  });
  it("marks invalid and falls back to the error id", () => {
    expect(a11y("e")).toEqual({ "aria-invalid": true, "aria-describedby": "e" });
  });
  it("uses the combined ids when given", () => {
    expect(a11y("e", "e h")).toEqual({ "aria-invalid": true, "aria-describedby": "e h" });
  });
});

describe("field adapters", () => {
  it("ToggleField is the approved switch and reports booleans", () => {
    const onChange = jest.fn();
    render(<ToggleField id="t" def={def({ key: "b", type: "boolean" })} value={false} onChange={onChange} />);
    const sw = screen.getByRole("switch");
    expect(sw).not.toBeChecked();
    fireEvent.click(sw);
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("DurationField passes the raw string through and shows the ms unit", () => {
    const onChange = jest.fn();
    render(<DurationField id="d" def={def({ key: "d", type: "duration" })} value={1000} onChange={onChange} />);
    expect(screen.getByText("ms")).toBeInTheDocument();
    fireEvent.change(screen.getByRole("spinbutton"), { target: { value: "250" } });
    expect(onChange).toHaveBeenCalledWith("250");
  });

  it("SecretField shows only the stored state, and Cancel discards the typed value", () => {
    const onChange = jest.fn();
    const { container } = render(
      <SecretField
        id="s"
        def={def({ key: "s", type: "secret", label: "Key" })}
        value=""
        onChange={onChange}
        hasValue={false}
        cleared={false}
        onClear={jest.fn()}
      />,
    );
    expect(screen.getByText("not set")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Clear Key/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Change Key" }));
    expect(container.querySelector("input[type=password]")).not.toBeNull();
    expect(container.querySelector("input[type=password]")).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(container.querySelector("input[type=password]")).toBeNull();
  });
});

describe("GroupForm rows on the approved Field", () => {
  const defs = [
    def({ key: "h.url", type: "url", help: "Base URL of the service." }),
    def({ key: "h.on", type: "boolean" }),
  ];
  const values: ISettingsValuesResponse = {
    version: 1,
    values: { "h.url": { value: "http://a", source: "db" }, "h.on": { value: true, source: "default" } },
  };

  it("links help text without marking the control invalid", () => {
    render(<GroupForm defs={defs} values={values} onSave={jest.fn()} />);
    const input = screen.getByLabelText("h.url");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(document.getElementById(input.getAttribute("aria-describedby")!)).toHaveTextContent("Base URL of the service.");
  });

  it("on a row error describes the control by both error and help", async () => {
    const onSave = jest.fn().mockRejectedValue(new SettingsApiError("bad", 422, { errors: { "h.url": "Not a URL" } }));
    render(<GroupForm defs={defs} values={values} onSave={onSave} />);
    fireEvent.change(screen.getByLabelText("h.url"), { target: { value: "http://b" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await screen.findByText("Not a URL");
    const input = screen.getByLabelText("h.url");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const texts = input
      .getAttribute("aria-describedby")!
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent);
    expect(texts).toEqual(["Not a URL", "Base URL of the service."]);
  });

  it("labels the boolean switch and saves its toggled value", async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    render(<GroupForm defs={defs} values={values} onSave={onSave} />);
    const sw = screen.getByLabelText("h.on");
    expect(sw).toHaveAttribute("role", "switch");
    expect(sw).toBeChecked();
    fireEvent.click(sw);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ "h.on": false }));
  });
});
