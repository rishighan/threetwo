/**
 * The old Bulma `.tag` / `.tags` classes no longer exist, so a `<span className="tag">` renders as bare glued text.
 * Label/value pairs use `foundations.labelValue` (<dl>), status/count chips use Badge / Pill (owner 2026-12-16: "convert").
 */
import fs from "fs";
import path from "path";

const CLIENT_ROOT = path.resolve(__dirname, "../../..");
const SKIP_DIR = /(^|\/)(node_modules|__tests__|__smoke__|stories|audit)(\/|$)/;

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!SKIP_DIR.test(path.relative(CLIENT_ROOT, full))) walk(full, out);
    } else if (/\.(tsx|jsx)$/.test(e.name) && !/\.(test|stories)\./.test(e.name)) out.push(full);
  }
  return out;
}

describe("no unstyled tag spans", () => {
  it("no component uses the removed Bulma tag / tags classes", () => {
    const bad = walk(CLIENT_ROOT).filter((f) => /className=(?:"|\{`)(?:[^"`]*\s)?tags?(?:\s[^"`]*)?(?:"|`)/.test(fs.readFileSync(f, "utf8")));
    expect(bad.map((f) => path.relative(CLIENT_ROOT, f))).toEqual([]);
  });
});
