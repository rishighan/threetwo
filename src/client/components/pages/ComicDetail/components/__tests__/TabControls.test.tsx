import React, { useState } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { TabControls } from "../TabControls";
import { createTabConfig } from "../../tabConfig";

jest.mock("../../tabs/VolumeInformation", () => ({ VolumeInformation: () => <div>volume info</div> }));
jest.mock("../../tabs/ArchiveOperations", () => ({ ArchiveOperations: () => <div>archive ops</div> }));
jest.mock("../../acquisition/AcquisitionPanel", () => ({ __esModule: true, default: () => <div>dc++ search</div> }));
jest.mock("../../acquisition/TorrentSearchPanel", () => ({ __esModule: true, default: () => <div>torrent search</div> }));
jest.mock("../../acquisition/DownloadsPanel", () => ({ __esModule: true, default: () => <div>downloads</div> }));

const tabs = () =>
  createTabConfig({
    data: { _id: "x" },
    hasAnyMetadata: true,
    areRawFileDetailsAvailable: true,
    airDCPPQuery: { issue: { name: "Batman" } },
    comicObjectId: "x",
    userSettings: {},
    issueName: "Batman",
    acquisition: { directconnect: { downloads: [{}, {}] }, torrent: [{}] },
    onReconcileMetadata: jest.fn(),
  } as any).filter((t) => t.shouldShow);

describe("ComicDetail tabs use the approved TabsNav", () => {
  it("keeps the tab ids, labels, glyphs and the Downloads count; a named tablist with aria wiring", async () => {
    render(<TabControls filteredTabs={tabs()} />);
    const list = screen.getByRole("tablist", { name: "Comic sections" });
    const all = within(list).getAllByRole("tab");
    expect(all.map((t) => t.textContent)).toEqual(["Metadata", "Archive Operations", "DC++ Search", "Torrent Search", "Downloads3"]);
    expect(all.map((t) => t.id.split("-tab-")[1])).toEqual(["1", "3", "4", "5", "6"]);
    expect(all[0]).toHaveAttribute("aria-selected", "true");
    expect(all[4].querySelector("i")!.className).toContain("download-bold-duotone");
    expect(all[0].querySelector("i")!.className).toContain("book-2-bold-duotone");
    const panel = await screen.findByRole("tabpanel", { name: "Metadata" });
    expect(all[0].getAttribute("aria-controls")).toBe(panel.id);
    expect(await within(panel).findByText("volume info")).toBeInTheDocument();
    // no more <a> tabs marked aria-current
    expect(list.querySelector("a,[aria-current]")).toBeNull();
  });

  it("only the selected panel renders its (lazy) content; clicking selects", async () => {
    render(<TabControls filteredTabs={tabs()} />);
    await screen.findByText("volume info");
    expect(screen.queryByText("torrent search")).toBeNull();
    fireEvent.click(screen.getByRole("tab", { name: "Torrent Search" }));
    expect(await screen.findByText("torrent search")).toBeInTheDocument();
    expect(screen.queryByText("volume info")).toBeNull();
    expect(screen.getByRole("tab", { name: "Torrent Search" })).toHaveAttribute("aria-selected", "true");
  });

  it("manual activation: arrow keys move focus without starting another panel; Home / End too", async () => {
    render(<TabControls filteredTabs={tabs()} />);
    await screen.findByText("volume info");
    const all = screen.getAllByRole("tab");
    act(() => all[0].focus());
    fireEvent.keyDown(all[0], { key: "ArrowRight" });
    expect(all[1]).toHaveFocus();
    fireEvent.keyDown(all[1], { key: "End" });
    expect(all[4]).toHaveFocus();
    expect(all[0]).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByText("downloads")).toBeNull();
  });

  it("follows a controlled activeTab (the parent returns to Metadata after a match is applied)", async () => {
    const Parent = () => {
      const [active, setActive] = useState<number | undefined>(5);
      return (
        <>
          <button onClick={() => setActive(1)}>back to metadata</button>
          <TabControls filteredTabs={tabs()} activeTab={active} setActiveTab={setActive} />
        </>
      );
    };
    render(<Parent />);
    expect(await screen.findByText("torrent search")).toBeInTheDocument();
    fireEvent.click(screen.getByText("back to metadata"));
    expect(await screen.findByText("volume info")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Metadata" })).toHaveAttribute("aria-selected", "true");
  });
});
