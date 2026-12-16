/** Pure helpers for the icon-style guard (kept separate so the rules can be tested against in-memory samples). */

export interface IconRef {
  cls: string;
  set: string;
  name: string;
}

/** Every literal Iconify class, in both `icon-[set--name]` and `icon-[set:name]` syntaxes. */
export function findIconRefs(src: string): IconRef[] {
  return [...src.matchAll(/icon-\[([a-z0-9-]+?)(?:--|:)([a-z0-9-]+)\]/g)].map((m) => ({ cls: m[0], set: m[1], name: m[2] }));
}

/** Icon classes assembled at runtime (Tailwind cannot see them): `icon-[${x}]` or `"icon-[" + x`. */
export function findDynamicIcons(src: string): string[] {
  const out: string[] = [];
  for (const m of src.matchAll(/icon-\[[^\]\n]*\$\{[^\n]*/g)) out.push(m[0]);
  for (const m of src.matchAll(/icon-\[["'`]\s*\+[^\n]*/g)) out.push(m[0]);
  return out;
}

/** Refs whose icon set is not Solar and not allow-listed. */
export function nonSolarRefs(refs: IconRef[], allowed: Record<string, string>): IconRef[] {
  return refs.filter((r) => r.set !== "solar" && !(r.cls in allowed));
}

/**
 * Arrow-like glyph names (Solar): `arrow-*`, `alt-arrow-*`, `double-alt-arrow-*`, `round-alt-arrow-*`, `square-alt-arrow-*`,
 * `arrow-to-*`, any `chevron` and any `sort-*` indicator. House rule (owner 2026-12-16, "use linear everywhere"):
 * bold-duotone is the house style for glyphs EXCEPT arrows and chevrons, which must be `-linear`.
 */
export const ARROW_GLYPH = /(^|-)(arrows?|chevrons?|sort)(-|$)/;

export function isArrowGlyph(name: string): boolean {
  return ARROW_GLYPH.test(name);
}

/** The style a Solar glyph must have: `-linear` for arrows and chevrons, `-bold-duotone` for everything else. */
export function requiredStyle(name: string): "-linear" | "-bold-duotone" {
  return isArrowGlyph(name) ? "-linear" : "-bold-duotone";
}

/** Solar refs that break the style rule (an arrow that is not linear, or any other glyph that is not bold-duotone). */
export function styleViolations<T extends IconRef>(refs: T[], allowed: Record<string, string> = {}): T[] {
  return refs.filter((r) => r.set === "solar" && !r.name.endsWith(requiredStyle(r.name)) && !(r.cls in allowed));
}
