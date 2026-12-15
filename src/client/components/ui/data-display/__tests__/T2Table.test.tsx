import React from "react";
import { render, screen } from "@testing-library/react";
import T2Table from "../T2Table";

beforeAll(() => {
  (global as any).IntersectionObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
});

describe("T2Table pager", () => {
  it("labels the icon-only pager buttons", () => {
    render(<T2Table sourceData={[{ a: 1 }]} columns={[{ header: "A", accessorKey: "a" }]} totalPages={1} />);
    expect(screen.getByRole("button", { name: "Previous page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeInTheDocument();
  });
});
