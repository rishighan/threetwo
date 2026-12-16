/**
 * Guard for the Storybook convention (see ui/APPROVED.md, "Storybook convention"): every story under
 * library/stories titled `Components/*` is tagged `approved`, every `Proposed/*` one is tagged `proposed`,
 * and `Patterns/*` stories import nothing from `library/proposed`. Titles and tags are read statically from the source.
 */
import fs from "fs";
import path from "path";

const STORIES = path.resolve(__dirname, "../stories");

const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : /\.stories\.tsx$/.test(e.name) ? [p] : [];
  });

const read = (file: string) => {
  const src = fs.readFileSync(file, "utf8");
  const title = /\btitle:\s*"([^"]+)"/.exec(src)?.[1];
  const tags = /\btags:\s*\[([^\]]*)\]/.exec(src)?.[1].match(/"([^"]+)"/g)?.map((t) => t.replace(/"/g, "")) ?? [];
  return { file: path.relative(STORIES, file), title, tags, src };
};

const stories = walk(STORIES).map(read);

describe("storybook title and tag convention", () => {
  it("finds stories", () => {
    expect(stories.length).toBeGreaterThan(10);
    for (const s of stories) expect({ file: s.file, hasTitle: !!s.title }).toEqual({ file: s.file, hasTitle: true });
  });

  it("every Components/* story is tagged approved (and autodocs)", () => {
    const comps = stories.filter((s) => s.title?.startsWith("Components/"));
    expect(comps.length).toBeGreaterThan(0);
    for (const s of comps) {
      expect({ file: s.file, approved: s.tags.includes("approved"), proposed: s.tags.includes("proposed"), autodocs: s.tags.includes("autodocs") }).toEqual({
        file: s.file,
        approved: true,
        proposed: false,
        autodocs: true,
      });
    }
  });

  it("Components/* stories import nothing from library/proposed", () => {
    for (const s of stories.filter((x) => x.title?.startsWith("Components/"))) {
      expect({ file: s.file, imports: /library\/proposed|\.\.\/proposed\//.test(s.src) }).toEqual({ file: s.file, imports: false });
    }
  });

  it("every Proposed/* story is tagged proposed", () => {
    const proposed = stories.filter((s) => s.title?.startsWith("Proposed/"));
    expect(proposed.length).toBeGreaterThan(0);
    for (const s of proposed) {
      expect({ file: s.file, proposed: s.tags.includes("proposed"), approved: s.tags.includes("approved") }).toEqual({
        file: s.file,
        proposed: true,
        approved: false,
      });
    }
  });

  it("OverlayHeader and OverlayFooter are approved Components; the overlay container (ModalPopover) stays Proposed", () => {
    const byTitle = (t: string) => stories.find((s) => s.title === t);
    for (const t of ["Components/OverlayHeader", "Components/OverlayFooter"]) {
      expect({ t, tags: byTitle(t)?.tags }).toEqual({ t, tags: ["approved", "autodocs"] });
    }
    expect(byTitle("Proposed/ModalPopover")?.tags).toEqual(["proposed"]);
    expect(stories.some((s) => s.title === "Components/ModalPopover" || s.title === "Components/Modal")).toBe(false);
  });

  it("no story still uses the old Library/ titles", () => {
    expect(stories.filter((s) => s.title?.startsWith("Library/")).map((s) => s.file)).toEqual([]);
  });

  it("Patterns/* stories are tagged patterns and use only approved components", () => {
    const patterns = stories.filter((x) => x.title?.startsWith("Patterns/"));
    expect(patterns.length).toBeGreaterThan(0);
    for (const s of patterns) {
      expect({ file: s.file, tagged: s.tags.includes("patterns") }).toEqual({ file: s.file, tagged: true });
      expect({ file: s.file, imports: /library\/proposed/.test(s.src) }).toEqual({ file: s.file, imports: false });
    }
  });
});
