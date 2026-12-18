/**
 * Guard for the house icon style (see ui/APPROVED.md, Icon row): every glyph is Solar `-bold-duotone` EXCEPT arrows and
 * chevrons, which are `-linear` ("arrows are linear", owner 2026-12-16),
 * every referenced glyph exists in @iconify-json/solar (a typo renders nothing, silently), and no icon class
 * is built dynamically (Tailwind would not generate it).
 */
import fs from "fs";
import path from "path";
import { findDynamicIcons, findIconRefs, isArrowGlyph, nonSolarRefs, requiredStyle, styleViolations } from "../iconGuard";

const CLIENT_ROOT = path.resolve(__dirname, "../../..");
const SOLAR: { icons: Record<string, unknown> } = JSON.parse(
  fs.readFileSync(require.resolve("@iconify-json/solar/icons.json"), "utf8"),
);

/**
 * Documented exceptions to the style rule (bold-duotone for glyphs, -linear for arrows and chevrons). Add a full class and
 * say why; keep this empty. (The old per-glyph allow-list was replaced by the pattern rule on 2026-12-16.)
 */
const ALLOWED_STYLE_EXCEPTIONS: Record<string, string> = {
  "icon-[solar--add-circle-outline]": 'Search card "Mark wanted": outline plus = not yet wanted (owner, 2026-12-18: "outline and bold", then "1").',
  "icon-[solar--check-circle-bold]": 'Search card "Remove from wanted": bold check = already wanted (owner, 2026-12-18: "outline and bold", then "1").',
};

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

  it("uses -bold-duotone for glyphs and -linear for arrows and chevrons (pattern rule, no per-glyph allow-list)", () => {
    expect(styleViolations(solar, ALLOWED_STYLE_EXCEPTIONS).map((f) => `${f.file}: ${f.cls} (needs ${requiredStyle(f.name)})`)).toEqual([]);
  });

  it("finds arrow glyphs in the app (guards against the pattern matching nothing)", () => {
    expect(solar.filter((f) => isArrowGlyph(f.name)).length).toBeGreaterThan(8);
  });

  it("only references glyphs that exist in @iconify-json/solar", () => {
    const missing = solar.filter((f) => !(f.name in SOLAR.icons));
    expect(missing.map((f) => `${f.file}: ${f.cls}`)).toEqual([]);
  });

  it("builds no icon class dynamically", () => {
    expect(dynamic).toEqual([]);
  });

  it("documents every allow-listed exception with a reason", () => {
    for (const why of [...Object.values(ALLOWED_STYLE_EXCEPTIONS), ...Object.values(ALLOWED_NON_SOLAR)]) expect(why.length).toBeGreaterThan(10);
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

  it("classifies arrow-like glyph names", () => {
    for (const n of ["arrow-down", "alt-arrow-down", "double-alt-arrow-up", "round-alt-arrow-left", "arrow-to-top-left", "arrow-right-up", "chevron-down", "sort-vertical"]) {
      expect(isArrowGlyph(n)).toBe(true);
      expect(requiredStyle(n)).toBe("-linear");
    }
    for (const n of ["settings", "danger-triangle", "download-minimalistic", "calendar", "course-up", "archive-down-minimlistic"]) {
      expect(isArrowGlyph(n)).toBe(false);
      expect(requiredStyle(n)).toBe("-bold-duotone");
    }
  });

  it("flags a non-linear arrow and a non-duotone glyph, accepts the right style", () => {
    const refs = findIconRefs(
      '"icon-[solar--alt-arrow-down-bold-duotone]" "icon-[solar--arrow-right-up-outline]" "icon-[solar--round-alt-arrow-left-bold]" "icon-[solar--settings-linear]" ' +
        '"icon-[solar--alt-arrow-down-linear]" "icon-[solar--settings-bold-duotone]"',
    );
    expect(styleViolations(refs).map((r) => r.name)).toEqual([
      "alt-arrow-down-bold-duotone",
      "arrow-right-up-outline",
      "round-alt-arrow-left-bold",
      "settings-linear",
    ]);
    expect(styleViolations(refs, { "icon-[solar--settings-linear]": "documented reason" }).map((r) => r.name)).not.toContain("settings-linear");
  });

  it("leaves a literal class alone", () => {
    expect(findDynamicIcons('"icon-[solar--home-bold-duotone]"')).toEqual([]);
  });
});
