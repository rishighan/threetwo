import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";

const comic = {
  data: {
    _id: "v1",
    sourcedMetadata: {
      comicvine: {
        id: 1,
        volumeInformation: { id: 42, name: "Batman", image: { small_url: "" }, description: "", publisher: { name: "DC Comics" }, start_year: "2011", count_of_issues: 52 },
      },
    },
  },
};
jest.mock("@tanstack/react-query", () => ({
  useQuery: ({ queryKey }: { queryKey: unknown[] }) =>
    queryKey[0] === "comicObject" ? { data: comic, isSuccess: true } : { data: undefined, isSuccess: false },
  useMutation: () => ({ mutate: jest.fn(), status: "idle" }),
}));
jest.mock("react-router", () => ({ useParams: () => ({ comicObjectId: "v1" }) }));
jest.mock("react-sliding-pane", () => ({ __esModule: true, default: () => null }));
jest.mock("../components/PotentialLibraryMatches", () => ({ __esModule: true, default: () => null }));
jest.mock("../../../ui/data-display/Carda", () => ({ Card: () => null, __esModule: true, default: () => null }));
jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("ellipsize", () => ({ __esModule: true, default: (s: string) => s }));
jest.mock("../../../../constants/endpoints", () => ({ COMICVINE_SERVICE_URI: "", LIBRARY_SERVICE_BASE_URI: "" }));

import VolumeDetails from "../VolumeDetail";

describe("Volume detail tabs use the approved TabsNav", () => {
  it("a named tablist with the same three tabs; the first is selected and its panel is labelled by it", () => {
    render(<VolumeDetails />);
    const list = screen.getByRole("tablist", { name: "Volume sections" });
    const tabs = within(list).getAllByRole("tab");
    expect(tabs.map((t) => t.textContent)).toEqual(["Issues in Volume", "Characters", "Story Arcs"]);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    expect(tabs[0].querySelector("i")!.className).toContain("documents-bold-duotone");
    expect(screen.getByRole("tabpanel", { name: "Issues in Volume" })).toBeInTheDocument();
    expect(list.querySelector("a,[aria-current]")).toBeNull();
  });

  it("clicking selects; arrow keys only move focus (manual activation)", () => {
    render(<VolumeDetails />);
    fireEvent.click(screen.getByRole("tab", { name: "Story Arcs" }));
    expect(screen.getByRole("tabpanel", { name: "Story Arcs" })).toHaveTextContent("Get story arcs");
    const tabs = screen.getAllByRole("tab");
    act(() => tabs[2].focus());
    fireEvent.keyDown(tabs[2], { key: "Home" });
    expect(screen.getAllByRole("tab")[0]).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Story Arcs" })).toHaveAttribute("aria-selected", "true");
  });
});
