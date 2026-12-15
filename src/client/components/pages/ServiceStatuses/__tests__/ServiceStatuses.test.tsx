import React from "react";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { ServiceStatuses } from "../ServiceStatuses";

jest.mock("axios", () => ({ __esModule: true, default: jest.fn() }));

describe("ServiceStatuses", () => {
  it("uses the section heading and a styled status block", async () => {
    (axios as unknown as jest.Mock).mockResolvedValue({ data: { core: "ok" } });
    const { container } = render(
      <QueryClientProvider client={new QueryClient()}>
        <ServiceStatuses />
      </QueryClientProvider>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Core Services" })).toBeInTheDocument();
    expect(container.querySelector(".title, .subtitle")).toBeNull();
    const pre = await screen.findByText(/"core": "ok"/);
    expect(pre.tagName).toBe("PRE");
    expect(pre.className).toContain("font-hasklig");
    expect(pre.className).toContain("overflow-x-auto");
  });
});
