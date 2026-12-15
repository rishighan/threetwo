import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { AsyncSelectPaginate } from "../AsyncSelectPaginate";

jest.mock("axios", () => ({ __esModule: true, default: { post: jest.fn() } }));

describe("AsyncSelectPaginate", () => {
  it("binds inputId, loads options, selects one and uses the approved styling", async () => {
    (axios.post as jest.Mock).mockResolvedValue({ data: { results: [{ id: 1, name: "Marvel" }], next: null } });
    const onChange = jest.fn();
    const { container } = render(<AsyncSelectPaginate inputId="pub" metronResource="publisher" onChange={onChange} placeholder="Pick" />);
    const input = container.querySelector("#pub") as HTMLElement;
    expect(input).toBeTruthy();
    await userEvent.click(input);
    await userEvent.click(await screen.findByText("Marvel"));
    expect(onChange.mock.calls[0][0]).toEqual({ label: "Marvel", value: 1 });
    expect(container.innerHTML).toContain("rounded-lg");
  });
});
