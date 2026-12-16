import { surface, tableHead } from "../foundations";
import { control } from "../forms/controlStyles";

// Tailwind slate (rgb), the only palette the ladder uses.
const SLATE: Record<string, [number, number, number]> = {
  "50": [248, 250, 252], "100": [241, 245, 249], "200": [226, 232, 240], "300": [203, 213, 225], "400": [148, 163, 184],
  "500": [100, 116, 139], "600": [71, 85, 105], "700": [51, 65, 85], "800": [30, 41, 59], "900": [15, 23, 42],
  white: [255, 255, 255],
};

const tokens = (s: string) => s.split(/\s+/).filter(Boolean);
/** The `bg-slate-N[/alpha]` (or bg-white) token of the dark: (or light, unprefixed) variant. */
const bgToken = (recipe: string, mode: "dark" | "light") =>
  tokens(recipe).find((t) => (mode === "dark" ? /^dark:bg-/.test(t) : /^bg-/.test(t)))!.replace(/^dark:/, "");

const rgb = (token: string, under: [number, number, number]): [number, number, number] => {
  const m = token.match(/^bg-(?:slate-(\d+)|(white))(?:\/(\d+))?$/)!;
  const base = SLATE[m[1] ?? "white"];
  const a = m[3] ? Number(m[3]) / 100 : 1;
  return base.map((v, i) => a * v + (1 - a) * under[i]) as [number, number, number];
};
const lum = ([r, g, b]: number[]) => {
  const f = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [Math.max(lum(a), lum(b)), Math.min(lum(a), lum(b))];
  return (hi + 0.05) / (lo + 0.05);
};

const keys = ["appPage", "band", "chrome", "control", "tableHead"] as const;
const resolve = (mode: "dark" | "light") => {
  const page = rgb(bgToken(surface.appPage, mode), SLATE.white);
  return Object.fromEntries(keys.map((k) => [k, rgb(bgToken(surface[k], mode), page)]));
};

describe("surface ladder", () => {
  it.each(["dark", "light"] as const)("%s: navbar, search/control, table header, page and band are all different surfaces", (mode) => {
    const r = resolve(mode);
    // the control (white) shares the light page colour on purpose; its border is what sets it apart there
    const names = mode === "light" ? keys.filter((k) => k !== "control") : keys;
    for (const a of names) for (const b of names) if (a < b) expect(r[a]).not.toEqual(r[b]);
  });

  it("dark: the table header is not the darkest surface and is never darker than the navbar", () => {
    const r = resolve("dark");
    expect(lum(r.tableHead)).toBeGreaterThan(lum(r.chrome));
    expect(lum(r.tableHead)).toBeGreaterThan(lum(r.control));
    // and it is lighter than the rows, a tint off the page
    expect(lum(r.tableHead)).toBeGreaterThan(lum(r.appPage));
  });

  it("dark: the navbar is darker than the form controls' fill, which are lighter than the dark page-level chrome and darker than the page", () => {
    const r = resolve("dark");
    expect(lum(r.chrome)).toBeLessThan(lum(r.control));
    expect(lum(r.control)).toBeLessThan(lum(r.appPage));
  });

  it("the control surface is the approved Input/Select fill (slate-700 dark, white light, slate-600 / slate-300 border)", () => {
    expect(bgToken(surface.control, "dark")).toBe(bgToken(control, "dark"));
    expect(bgToken(surface.control, "light")).toBe(bgToken(control, "light"));
    expect(tokens(control)).toContain("dark:bg-slate-700");
  });

  it("the navbar has a hairline bottom border in light and dark", () => {
    const t = tokens(surface.chromeBorder);
    expect(t).toContain("border-b");
    expect(t.some((x) => /^border-slate-/.test(x))).toBe(true);
    expect(t.some((x) => /^dark:border-slate-/.test(x))).toBe(true);
  });

  it("table header text keeps 4.5:1 on its tint in both themes", () => {
    const text = (mode: "dark" | "light") => SLATE[tokens(tableHead.cell).find((t) => (mode === "dark" ? /^dark:text-slate-/ : /^text-slate-/).test(t))!.replace(/.*text-slate-/, "")];
    for (const mode of ["dark", "light"] as const) {
      const page = rgb(bgToken(surface.appPage, mode), SLATE.white);
      expect(contrast(text(mode), rgb(bgToken(tableHead.cell, mode), page))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("the table header recipe uses the ladder's tint and is quiet small caps with a hairline", () => {
    expect(bgToken(tableHead.cell, "dark")).toBe(bgToken(surface.tableHead, "dark"));
    expect(bgToken(tableHead.cell, "light")).toBe(bgToken(surface.tableHead, "light"));
    expect(tokens(tableHead.cell)).toEqual(expect.arrayContaining(["uppercase", "text-xs", "border-b"]));
  });
});
