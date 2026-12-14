import type { ISettingDef, ISettingValueView } from "threetwo-ui-typings";

/** Placeholder shown in the UI for a stored secret. Never sent to the server. */
export const MASK = "•".repeat(6);

export interface GroupNode {
  id: string;
  label: string;
  children: GroupNode[];
  defs: ISettingDef[];
}

/** Build a group tree from `group` paths ("A/B"); node id is the full path. */
export function buildGroupTree(defs: ISettingDef[]): GroupNode[] {
  const roots: GroupNode[] = [];
  for (const def of defs) {
    const parts = def.group.split("/");
    let level = roots;
    let node: GroupNode | undefined;
    parts.forEach((label, i) => {
      const id = parts.slice(0, i + 1).join("/");
      let found = level.find((n) => n.id === id);
      if (!found) {
        found = { id, label, children: [], defs: [] };
        level.push(found);
      }
      node = found;
      level = found.children;
    });
    node?.defs.push(def);
  }
  return roots;
}

export function isModified(_def: ISettingDef, v?: ISettingValueView): boolean {
  return v?.source === "db";
}

export function filterDefs(
  defs: ISettingDef[],
  values: Record<string, ISettingValueView>,
  opts: { query: string; modifiedOnly: boolean },
): ISettingDef[] {
  const q = opts.query.trim().toLowerCase();
  return defs.filter((d) => {
    if (opts.modifiedOnly && !isModified(d, values[d.key])) return false;
    if (!q) return true;
    return [d.label, d.key, d.help ?? ""].some((s) => s.toLowerCase().includes(q));
  });
}

const sameValue = (a: unknown, b: unknown): boolean =>
  a === b || JSON.stringify(a) === JSON.stringify(b);

export function buildPatch(
  defs: ISettingDef[],
  values: Record<string, ISettingValueView>,
  form: Record<string, unknown>,
  resets: string[],
  clears: string[],
): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  for (const def of defs) {
    const { key } = def;
    if (resets.includes(key)) {
      patch[key] = null;
      continue;
    }
    if (def.readOnly) continue;
    if (def.type === "secret") {
      if (clears.includes(key)) {
        patch[key] = null;
        continue;
      }
      const next = form[key];
      if (typeof next === "string" && next !== "" && next !== MASK) patch[key] = next;
      continue;
    }
    if (!(key in form)) continue;
    if (!sameValue(form[key], values[key]?.value)) patch[key] = form[key];
  }
  return patch;
}
