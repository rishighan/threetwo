import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";

const useQuery = jest.fn();
jest.mock("../../../../../graphql/generated", () => ({
  useGetWeeklyPullListQuery: (...a: unknown[]) => useQuery(...a),
}));
jest.mock("embla-carousel-react", () => () => [jest.fn(), undefined]);
jest.mock("../../../../ui/layout/Header", () => ({ __esModule: true, default: () => null }));
jest.mock("../../../../ui/data-display/Carda", () => ({ __esModule: true, default: () => null }));
jest.mock("ellipsize", () => ({ __esModule: true, default: (s: string) => s }));
jest.mock("axios", () => ({ __esModule: true, default: { request: jest.fn() } }));
jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
  useMutation: () => ({ mutate: jest.fn() }),
}));

import { PullList } from "../PullList";

const startDates = () => useQuery.mock.calls.map((c) => c[0].input.startDate);
const distinct = () => Array.from(new Set(startDates()));

beforeEach(() => {
  useQuery.mockReset();
  useQuery.mockReturnValue({ data: undefined, isSuccess: false, isLoading: true, isError: false, refetch: jest.fn() });
});

describe("Dashboard PullList date field", () => {
  it("starts on today in the original yyyy/M/dd format, with a DatePickerField (no old 'Pick a date' text button)", () => {
    render(<PullList />);
    expect(startDates()[0]).toMatch(/^\d{4}\/\d{1,2}\/\d{2}$/);
    expect(screen.getByLabelText("Week of")).toHaveAttribute("placeholder", "yyyy-MM-dd");
    expect(screen.queryByText("Pick a date")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pick a date" })).toBeInTheDocument(); // the field's calendar IconButton
  });

  it("choosing a day updates the query's startDate as yyyy/MM/dd", () => {
    render(<PullList />);
    fireEvent.click(screen.getByRole("button", { name: "Pick a date" }));
    const dialog = screen.getByRole("dialog", { name: "Calendar" });
    fireEvent.click(dialog.querySelectorAll<HTMLElement>("td > button")[10]);
    const last = startDates().at(-1);
    expect(last).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);
    expect(screen.getByLabelText("Week of")).toHaveValue(last!.replace(/\//g, "-"));
  });

  it("typing a valid date refetches once with yyyy/MM/dd", () => {
    render(<PullList />);
    const before = distinct().length;
    fireEvent.change(screen.getByLabelText("Week of"), { target: { value: "2026-03-05" } });
    expect(distinct()).toHaveLength(before + 1);
    expect(startDates().at(-1)).toBe("2026/03/05");
  });

  it("clearing or typing an invalid date keeps the last valid date and does not refetch", () => {
    render(<PullList />);
    const input = screen.getByLabelText("Week of");
    fireEvent.change(input, { target: { value: "2026-03-05" } });
    const calls = useQuery.mock.calls.length;
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.change(input, { target: { value: "2026-13-45" } });
    fireEvent.change(input, { target: { value: "not a date" } });
    expect(useQuery.mock.calls.length).toBe(calls);
    expect(startDates().at(-1)).toBe("2026/03/05");
    expect(startDates().every((d) => !!d)).toBe(true);
    expect(screen.getByText("2026/03/05")).toBeInTheDocument();
  });
});
