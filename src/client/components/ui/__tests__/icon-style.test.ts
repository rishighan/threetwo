/**
 * Guard for the house icon style (see ui/APPROVED.md, Icon row): every Solar glyph is `-bold-duotone`,
 * and every referenced glyph exists in @iconify-json/solar (a typo renders nothing, silently).
 */
import fs from "fs";
import path from "path";

const CLIENT_ROOT = path.resolve(__dirname, "../../..");
const SOLAR: { icons: Record<string, unknown> } = JSON.parse(
  fs.readFileSync(require.resolve("@iconify-json/solar/icons.json"), "utf8"),
);

/**
 * Documented exceptions to the bold-duotone rule. Add a full class and say why; keep this empty if possible.
 * (None today: every glyph has a bold-duotone twin.)
 */
const ALLOWED_NON_DUOTONE: Record<string, string> = {};

const SKIP_DIR = /(^|\/)(library|stories|__tests__|__smoke__|node_modules)(\/|$)/;
const SOURCE = /\.(tsx?|jsx?)$/;
const TEST_FILE = /\.(test|stories)\.(tsx?|jsx?)$/;

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(CLIENT_ROOT, full);
    if (entry.isDirectory()) {
      if (!SKIP_DIR.test(rel)) walk(full, out);
    } else if (SOURCE.test(entry.name) && !TEST_FILE.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const found: { file: string; cls: string; name: string }[] = [];
for (const file of walk(CLIENT_ROOT)) {
  const src = fs.readFileSync(file, "utf8");
  for (const m of src.matchAll(/icon-\[solar--([a-z0-9-]+)\]/g)) {
    found.push({ file: path.relative(CLIENT_ROOT, file), cls: m[0], name: m[1] });
  }
}

describe("Solar icon style", () => {
  it("finds icon literals (guards against the scan silently matching nothing)", () => {
    expect(found.length).toBeGreaterThan(50);
  });

  it("uses only -bold-duotone glyphs", () => {
    const bad = found.filter((f) => !f.name.endsWith("-bold-duotone") && !(f.cls in ALLOWED_NON_DUOTONE));
    expect(bad.map((f) => `${f.file}: ${f.cls}`)).toEqual([]);
  });

  it("only references glyphs that exist in @iconify-json/solar", () => {
    const missing = found.filter((f) => !(f.name in SOLAR.icons));
    expect(missing.map((f) => `${f.file}: ${f.cls}`)).toEqual([]);
  });

  it("documents every allow-listed exception with a reason", () => {
    for (const [cls, why] of Object.entries(ALLOWED_NON_DUOTONE)) expect(why.length).toBeGreaterThan(10);
  });
});
