import fs from "fs";
import path from "path";

const root = path.resolve(__dirname, "../..");
const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? (e.name === "__tests__" || e.name === "stories" ? [] : walk(p)) : /\.tsx$/.test(e.name) ? [p] : [];
  });

// Source scan: every <ThemedSlidingPane> usage hides the library header and renders an OverlayHeader (directly, or through the
// SlidingPaneFrame / MatchDrawer layouts that wrap it).
const usages = walk(root).filter((f) => /<ThemedSlidingPane[\s>]/.test(fs.readFileSync(f, "utf8")));

describe("every ThemedSlidingPane renders an OverlayHeader", () => {
  it("finds the known usages", () => {
    expect(usages.length).toBeGreaterThanOrEqual(3);
  });

  it.each(usages.map((f) => [path.relative(root, f), f]))("%s", (_name, file) => {
    const src = fs.readFileSync(file, "utf8");
    const pane = /<ThemedSlidingPane[\s\S]*?\n\s*>/.exec(src)?.[0] ?? "";
    expect(pane).toMatch(/hideHeader/);
    expect(pane).not.toMatch(/\btitle=/);
    expect(src).toMatch(/<SlidingPaneFrame|renderSlidingPanelContent/);
  });

  it("the frame and the match drawer render OverlayHeader", () => {
    for (const f of ["ui/layout/SlidingPaneFrame.tsx", "pages/ComicDetail/MatchPanel/MatchDrawer.tsx"]) {
      expect(fs.readFileSync(path.join(root, f), "utf8")).toMatch(/<OverlayHeader/);
    }
  });

  it("no pane content is rendered outside a frame or drawer", () => {
    for (const f of usages) {
      const src = fs.readFileSync(f, "utf8");
      const body = src.slice(src.indexOf("<ThemedSlidingPane"), src.indexOf("</ThemedSlidingPane>"));
      if (/<SlidingPaneFrame/.test(body)) continue;
      // ComicDetail: its content comes from renderSlidingPanelContent, whose every case is a MatchDrawer or SlidingPaneFrame panel
      expect(body).toMatch(/renderSlidingPanelContent/);
      const content = fs.readFileSync(path.join(root, "pages/ComicDetail/components/SlidingPanelContent.tsx"), "utf8");
      expect((content.match(/<MatchDrawer/g) || []).length + (content.match(/<SlidingPaneFrame/g) || []).length).toBe(4);
    }
  });
});
