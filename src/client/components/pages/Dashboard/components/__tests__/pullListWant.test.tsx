import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const useQuery = jest.fn();
jest.mock("../../../../../graphql/generated", () => ({
  useGetWeeklyPullListQuery: (...a: unknown[]) => useQuery(...a),
}));
jest.mock("embla-carousel-react", () => () => [jest.fn(), undefined]);
jest.mock("../../../../ui/layout/Header", () => ({ __esModule: true, default: () => null }));
jest.mock("../../../../ui/data-display/Carda", () => ({
  __esModule: true,
  default: ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div>
      <h3>{title}</h3>
      {children}
    </div>
  ),
  CardRow: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
jest.mock("ellipsize", () => ({ __esModule: true, default: (s: string) => s }));
const postWant = jest.fn();
jest.mock("../../../Search/search.api", () => ({ postWant: (...a: unknown[]) => postWant(...a) }));

import { PullList } from "../PullList";
import { locgIdFromUrl, toLocgWant } from "../pullList.want";

describe("locgIdFromUrl", () => {
  it.each([
    ["https://leagueofcomicgeeks.com/comic/1234567/batman-1", "1234567"],
    ["/comic/42", "42"],
    ["/comic/42/", "42"],
    ["/comic/42/x?variant=9", "42"],
    ["/comic/42?variant=9", "42"],
  ])("%s -> %s", (url, id) => expect(locgIdFromUrl(url)).toBe(id));

  it.each([[undefined], [null], [""], ["/series/42"], ["/comic/abc"], ["junk"]])("%p -> null", (url) =>
    expect(locgIdFromUrl(url)).toBeNull(),
  );
});

describe("toLocgWant", () => {
  const item = { name: "Batman #12", publisher: "DC", cover: "c.jpg", url: "/comic/77/batman-12?variant=5" };

  it("maps a LoCG item: source, kind, locgId, issue and raw", () => {
    expect(toLocgWant(item)).toEqual({
      source: "locg",
      kind: "issue",
      locgId: "77",
      issue: { id: 77, issueNumber: "12" },
      raw: { name: "Batman #12", publisher: "DC", cover: "c.jpg", url: item.url },
    });
  });

  it("is null without a LoCG id in the url", () => {
    expect(toLocgWant({ ...item, url: null })).toBeNull();
  });
});

describe("PullList Want button", () => {
  const items = [
    { name: "Batman #12", publisher: "DC", cover: "c.jpg", url: "/comic/77/batman-12" },
    { name: "Orphan #1", publisher: "X", cover: null, url: null },
  ];
  const setup = (state: string) => {
    postWant.mockReset().mockResolvedValue(state);
    useQuery.mockReturnValue({
      data: { getWeeklyPullList: { result: items } },
      isSuccess: true,
      isLoading: false,
      isError: false,
    });
    render(
      <QueryClientProvider client={new QueryClient()}>
        <PullList />
      </QueryClientProvider>,
    );
  };

  it("posts the LoCG want and shows Wanted afterwards", async () => {
    setup("created");
    fireEvent.click(screen.getAllByRole("button", { name: "Want" })[0]);
    await waitFor(() => expect(screen.getByText("Wanted")).toBeInTheDocument());
    expect(postWant).toHaveBeenCalledWith(toLocgWant(items[0]));
    expect(screen.getAllByRole("button", { name: "Want" })).toHaveLength(1);
  });

  it("shows In library when the comic is owned", async () => {
    setup("owned");
    fireEvent.click(screen.getAllByRole("button", { name: "Want" })[0]);
    await waitFor(() => expect(screen.getByText("In library")).toBeInTheDocument());
  });

  it("disables Want for an item without a LoCG id", () => {
    setup("created");
    expect(screen.getAllByRole("button", { name: "Want" })[1]).toBeDisabled();
  });

  it("disables Want while a request is pending, so a second click sends nothing", async () => {
    setup("created");
    postWant.mockReturnValue(new Promise(() => {}));
    const [want] = screen.getAllByRole("button", { name: "Want" });
    fireEvent.click(want);
    await waitFor(() => expect(want).toBeDisabled());
    fireEvent.click(want);
    expect(postWant).toHaveBeenCalledTimes(1);
  });

  it("shows an error Alert when marking fails and lets the user retry", async () => {
    setup("created");
    postWant.mockRejectedValueOnce(new Error("core is down"));
    fireEvent.click(screen.getAllByRole("button", { name: "Want" })[0]);
    expect(await screen.findByText("core is down")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Want" })[0]).toBeEnabled();
  });
});
