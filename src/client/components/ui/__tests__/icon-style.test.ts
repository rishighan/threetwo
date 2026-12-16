/**
 * Guard for the house icon style (see ui/APPROVED.md, Icon row): every glyph is Solar `-bold-duotone`,
 * every referenced glyph exists in @iconify-json/solar (a typo renders nothing, silently), and no icon class
 * is built dynamically (Tailwind would not generate it).
 */
import fs from "fs";
import path from "path";
import { findDynamicIcons, findIconRefs, nonSolarRefs } from "../iconGuard";

const CLIENT_ROOT = path.resolve(__dirname, "../../..");
const SOLAR: { icons: Record<string, unknown> } = JSON.parse(
  fs.readFileSync(require.resolve("@iconify-json/solar/icons.json"), "utf8"),
);

/** Documented exceptions to the bold-duotone rule. Add a full class and say why; keep this empty if possible. */
const ALLOWED_NON_DUOTONE: Record<string, string> = {
  "icon-[solar--arrow-right-up-outline]":
    "Owner decision: the external-link arrow stays the slim outline glyph; the duotone arrow reads as a filled triangle.",
  "icon-[solar--arrow-left-linear]": "Owner decision: table pager keeps the original slim linear arrows.",
  "icon-[solar--arrow-right-linear]": "Owner decision: table pager keeps the original slim linear arrows.",
  "icon-[solar--alt-arrow-down-linear]":
    "Disclosure chevron (reconciler 'Show N matching fields'): the bold-duotone alt-arrow renders as a filled triangle fragment the owner rejected; slim linear like the pager arrows.",
  "icon-[solar--alt-arrow-up-linear]": "Disclosure chevron, open state of the reconciler 'Hide N matching fields' toggle (see alt-arrow-down-linear).",
  "icon-[solar--alt-arrow-right-linear]":
    "Disclosure chevron of the Match panel 'Manual Search' toggle (rotates 90deg when open); replaces the filled-triangle bold-duotone alt-arrow.",
};

/**
 * Disclosure / expand toggles must not use the filled-triangle `alt-arrow-*-bold(-duotone)` glyphs.
 * Only the approved Select keeps its chevron until the owner decides (see taskV-report.md).
 */
const FILLED_TRIANGLE = /^alt-arrow-(up|down|left|right)-bold(-duotone)?$/;
const FILLED_TRIANGLE_ALLOWED_FILES = new Set(["components/ui/forms/Select.tsx"]);

/** Documented exceptions to the Solar-only rule. Add a full class and say why; keep this empty if possible. */
const ALLOWED_NON_SOLAR: Record<string, string> = {};

const GUARD_HELPER = /(^|\/)iconGuard\.ts$/;
const SKIP_DIR = /(^|\/)(library|stories|__tests__|__smoke__|node_modules)(\/|$)/;
const SOURCE = /\.(tsx?|jsx?)$/;
const TEST_FILE = /\.(test|stories)\.(tsx?|jsx?)$/;

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(CLIENT_ROOT, full);
    if (entry.isDirectory()) {
      if (!SKIP_DIR.test(rel)) walk(full, out);
    } else if (SOURCE.test(entry.name) && !TEST_FILE.test(entry.name) && !GUARD_HELPER.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

const found: { file: string; cls: string; set: string; name: string }[] = [];
const dynamic: string[] = [];
for (const file of walk(CLIENT_ROOT)) {
  const src = fs.readFileSync(file, "utf8");
  const rel = path.relative(CLIENT_ROOT, file);
  for (const r of findIconRefs(src)) found.push({ file: rel, ...r });
  for (const d of findDynamicIcons(src)) dynamic.push(`${rel}: ${d}`);
}
const solar = found.filter((f) => f.set === "solar");

describe("Solar icon style", () => {
  it("finds icon literals (guards against the scan silently matching nothing)", () => {
    expect(solar.length).toBeGreaterThan(50);
  });

  it("uses only the Solar icon set", () => {
    expect(nonSolarRefs(found, ALLOWED_NON_SOLAR).map((f) => `${(f as any).file}: ${f.cls}`)).toEqual([]);
  });

  it("uses only -bold-duotone glyphs", () => {
    const bad = solar.filter((f) => !f.name.endsWith("-bold-duotone") && !(f.cls in ALLOWED_NON_DUOTONE));
    expect(bad.map((f) => `${f.file}: ${f.cls}`)).toEqual([]);
  });

  it("only references glyphs that exist in @iconify-json/solar", () => {
    const missing = solar.filter((f) => !(f.name in SOLAR.icons));
    expect(missing.map((f) => `${f.file}: ${f.cls}`)).toEqual([]);
  });

  it("builds no icon class dynamically", () => {
    expect(dynamic).toEqual([]);
  });

  it("uses no filled-triangle alt-arrow glyph for a disclosure (slim linear chevrons instead)", () => {
    const bad = solar.filter((f) => FILLED_TRIANGLE.test(f.name) && !FILLED_TRIANGLE_ALLOWED_FILES.has(f.file));
    expect(bad.map((f) => `${f.file}: ${f.cls}`)).toEqual([]);
    expect(FILLED_TRIANGLE.test("alt-arrow-down-bold-duotone")).toBe(true);
    expect(FILLED_TRIANGLE.test("alt-arrow-down-linear")).toBe(false);
  });

  it("documents every allow-listed exception with a reason", () => {
    for (const why of [...Object.values(ALLOWED_NON_DUOTONE), ...Object.values(ALLOWED_NON_SOLAR)]) expect(why.length).toBeGreaterThan(10);
  });
});

describe("guard rules fire on bad samples", () => {
  it("parses both `--` and `:` syntaxes", () => {
    const refs = findIconRefs('a="icon-[solar--home-bold-duotone]" b="icon-[solar:home-bold-duotone]"');
    expect(refs.map((r) => [r.set, r.name])).toEqual([
      ["solar", "home-bold-duotone"],
      ["solar", "home-bold-duotone"],
    ]);
  });

  it("flags a non-Solar set in either syntax unless allow-listed", () => {
    const refs = findIconRefs('"icon-[simple-icons--gamespot]" "icon-[mdi:home]"');
    expect(nonSolarRefs(refs, {}).map((r) => r.cls)).toEqual(["icon-[simple-icons--gamespot]", "icon-[mdi:home]"]);
    expect(nonSolarRefs(refs, { "icon-[mdi:home]": "documented reason" }).map((r) => r.cls)).toEqual(["icon-[simple-icons--gamespot]"]);
  });

  it("flags template-interpolated classes", () => {
    expect(findDynamicIcons("`h-5 icon-[${name}] w-5`")).toHaveLength(1);
  });

  it("flags string-concatenated classes", () => {
    expect(findDynamicIcons('"icon-[" + name + "]"')).toHaveLength(1);
    expect(findDynamicIcons("'icon-[' + name")).toHaveLength(1);
  });

  it("leaves a literal class alone", () => {
    expect(findDynamicIcons('"icon-[solar--home-bold-duotone]"')).toEqual([]);
  });
});
