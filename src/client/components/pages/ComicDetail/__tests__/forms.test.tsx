import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MatchSearchForm } from "../MatchPanel/MatchSearchForm";
import { EditMetadataPanel } from "../components/EditMetadataPanel";

jest.mock("../MatchPanel/hooks", () => ({ useMatchSource: () => ({}) }));
jest.mock("../async-select/AsyncSelectPaginate", () => ({
  __esModule: true,
  default: ({ inputId }: { inputId?: string }) => <input id={inputId} data-testid="async" />,
}));

describe("MatchSearchForm", () => {
  it("labels every field, bounds the form width and submits on Enter", async () => {
    const onSearch = jest.fn();
    const { container } = render(<MatchSearchForm source="comicvine" onSearch={onSearch} initialValues={{ issueName: "Hulk" } as any} />);
    expect(screen.getByLabelText("Issue Name")).toHaveValue("Hulk");
    expect(screen.getByLabelText("Issue Number")).toBeInTheDocument();
    expect(screen.getByLabelText("Year")).toBeInTheDocument();
    expect(container.querySelector("form")).toHaveClass("max-w-2xl", "space-y-4");
    expect(screen.getByRole("button", { name: "Search" })).toHaveAttribute("type", "submit");
    fireEvent.submit(container.querySelector("form")!);
    await waitFor(() => expect(onSearch).toHaveBeenCalledTimes(1));
  });
});

describe("EditMetadataPanel", () => {
  it("gives every control an accessible name; async selects bind to their label; buttons do not submit", () => {
    render(<EditMetadataPanel data={{ name: "Issue" }} />);
    for (const l of ["Issue Details", "Issue Number", "Issue Year", "Page Count", "Description", "SKU", "UPC Code"]) {
      expect(screen.getByLabelText(l)).toBeInTheDocument();
    }
    for (const l of ["Publisher", "Story Arc", "Series"]) {
      expect(screen.getByLabelText(l)).toHaveAttribute("data-testid", "async");
    }
    expect(screen.getByRole("button", { name: "Add credit" })).toHaveAttribute("type", "button");
    fireEvent.click(screen.getByRole("button", { name: "Add credit" }));
    expect(screen.getByLabelText("Creator")).toBeInTheDocument();
    expect(screen.getByLabelText("Role")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove credit 1" })).toHaveAttribute("type", "button");
  });
});
