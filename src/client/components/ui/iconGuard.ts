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
