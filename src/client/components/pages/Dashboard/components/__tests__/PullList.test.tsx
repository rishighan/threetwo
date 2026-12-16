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
import { formatPickerDate } from "../../../../ui/forms";

const startDates = () => useQuery.mock.calls.map((c) => c[0].input.startDate);

beforeEach(() => {
  useQuery.mockReset();
  useQuery.mockReturnValue({ data: undefined, isSuccess: false, isLoading: true, isError: false, refetch: jest.fn() });
});

describe("Dashboard PullList date field", () => {
  it("starts on today in the original yyyy/M/dd format, with a picker button and no text input", () => {
    render(<PullList />);
    expect(startDates()[0]).toMatch(/^\d{4}\/\d{1,2}\/\d{2}$/);
    expect(screen.queryByRole("textbox")).toBeNull();
    const btn = screen.getByLabelText("Week of");
    expect(btn.tagName).toBe("BUTTON");
    expect(btn).toHaveAttribute("data-variant", "picker");
    expect(btn).toHaveAccessibleName(`Week of ${formatPickerDate(new Date())}`);
    expect(btn).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("choosing a day updates the query's startDate as yyyy/MM/dd and the button shows it", () => {
    render(<PullList />);
    fireEvent.click(screen.getByLabelText("Week of"));
    const dialog = screen.getByRole("dialog", { name: "Calendar" });
    fireEvent.click(dialog.querySelectorAll<HTMLElement>("td > button")[10]);
    const last = startDates().at(-1)!;
    expect(last).toMatch(/^\d{4}\/\d{2}\/\d{2}$/);
    const [y, m, d] = last.split("/").map(Number);
    expect(screen.getByLabelText("Week of")).toHaveTextContent(formatPickerDate(new Date(y, m - 1, d)));
    expect(screen.getByText(last)).toBeInTheDocument();
  });

  it("re-picking the chosen day keeps the date: startDate is never empty and nothing refetches", () => {
    render(<PullList />);
    fireEvent.click(screen.getByLabelText("Week of"));
    fireEvent.click(screen.getByRole("dialog").querySelectorAll<HTMLElement>("td > button")[10]);
    const chosen = startDates().at(-1);
    const calls = useQuery.mock.calls.length;
    fireEvent.click(screen.getByLabelText("Week of"));
    fireEvent.click(screen.getByRole("dialog").querySelector<HTMLElement>("td[data-selected] > button")!);
    expect(useQuery.mock.calls.length).toBe(calls);
    expect(startDates().at(-1)).toBe(chosen);
    expect(startDates().every((d) => !!d)).toBe(true);
  });
});
