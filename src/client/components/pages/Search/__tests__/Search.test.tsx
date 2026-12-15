import React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Search } from "../Search";

jest.mock("ellipsize", () => ({ __esModule: true, default: (s: string) => s }));
jest.mock("html-to-text", () => ({ convert: (s: string) => s }));
jest.mock("../../../../shared/utils/i18n.util", () => ({}));
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (k: string) => k }) }));

const renderSearch = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Search {...({} as any)} />
    </QueryClientProvider>,
  );

describe("Search resource chips", () => {
  it("are radio chips in a named group, Volumes selected by default", () => {
    renderSearch();
    const group = screen.getByRole("group", { name: "Search for" });
    expect(group.tagName).toBe("FIELDSET");
    expect(screen.getByRole("radio", { name: "Volumes" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Issues" })).not.toBeChecked();
    expect(screen.getByRole("radio", { name: "Volumes" })).toHaveAttribute("id", "volume");
  });

  it("move with the arrow keys and click", async () => {
    renderSearch();
    act(() => screen.getByRole("radio", { name: "Volumes" }).focus());
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Issues" })).toBeChecked();
    await userEvent.click(screen.getByText("Volumes"));
    expect(screen.getByRole("radio", { name: "Volumes" })).toBeChecked();
  });
});
