import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import settingsMenu from "../../../../constants/settings/settingsMenu.json";
import { Settings, getSettingsContent } from "../Settings";

jest.mock("axios", () => {
  const fn: any = jest.fn(() => Promise.resolve({ data: {} }));
  fn.get = jest.fn(() => Promise.resolve({ data: {} }));
  fn.post = jest.fn(() => Promise.resolve({ data: {} }));
  return { __esModule: true, default: fn };
});

jest.mock("../DockerVars/DockerVars", () => ({
  __esModule: true,
  default: () => <h2>Docker Environment Variables</h2>,
}));

const renderSettings = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <Settings {...({} as any)} />
    </QueryClientProvider>,
  );
};

const collectLeafIds = (items: any[]): string[] =>
  items.flatMap((i) =>
    i.children && i.children.length ? collectLeafIds(i.children) : [String(i.id)],
  );

describe("Settings", () => {
  beforeEach(() => jest.clearAllMocks());

  it("has content for every menu leaf", () => {
    const contentIds = getSettingsContent().map((c) => c.id);
    // group ids in the JSON are numeric category ids, not content ids
    const leaves = collectLeafIds(settingsMenu as any[]).filter(
      (id) => !/^\d+$/.test(id),
    );
    expect(leaves.length).toBeGreaterThan(0);
    leaves.forEach((id) => expect(contentIds).toContain(id));
  });

  it("opens on a real page", () => {
    renderSettings();
    expect(screen.getByText("Docker Environment Variables")).toBeInTheDocument();
  });

  it("selects the first child when a group header is clicked", () => {
    renderSettings();
    fireEvent.click(screen.getByText("AirDC++"));
    expect(screen.queryByText("Docker Environment Variables")).toBeNull();
    expect(screen.getByText("Configure AirDC++")).toBeInTheDocument();
    expect(screen.getByText("Hubs")).toBeInTheDocument();
  });

  it("collapses an expanded group when its header is clicked again", () => {
    renderSettings();
    fireEvent.click(screen.getByText("AirDC++"));
    expect(screen.getByText("Hubs")).toBeInTheDocument();
    fireEvent.click(screen.getByText("AirDC++"));
    expect(screen.queryByText("Hubs")).toBeNull();
  });

  it("menu has none of the dead ids", () => {
    const allIds = (items: any[]): string[] =>
      items.flatMap((i) => [String(i.id), ...allIds(i.children ?? [])]);
    const ids = allIds(settingsMenu as any[]);
    [
      "gen-db", "api", "options", "adc-add-config",
      "qbt-additional-configuration", "prowlarr-additional-configuration",
      "core-service", "metadata-service", "testers", "software",
    ].forEach((id) => expect(ids).not.toContain(id));
  });
});
