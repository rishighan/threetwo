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
    const parts = def.group.split("/").filter((p) => p.trim() !== "");
    if (parts.length === 0) parts.push("General");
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

/**
 * Splits custom panels into those whose id path descends from an existing group-tree node (nested under the
 * nearest such node, keyed by node id) and the rest (shown in their own section lists).
 */
export function splitPanels<P extends { id: string }>(
  tree: GroupNode[],
  panels: P[],
): { nested: Record<string, P[]>; rest: P[] } {
  const ids = new Set<string>();
  const walk = (list: GroupNode[]) => list.forEach((n) => (ids.add(n.id), walk(n.children)));
  walk(tree);
  const nested: Record<string, P[]> = {};
  const rest: P[] = [];
  for (const p of panels) {
    const parts = p.id.split("/");
    let parent: string | undefined;
    for (let i = parts.length - 1; i > 0 && !parent; i--) {
      const cand = parts.slice(0, i).join("/");
      if (ids.has(cand)) parent = cand;
    }
    if (parent) (nested[parent] ??= []).push(p);
    else rest.push(p);
  }
  return { nested, rest };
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

const stable = (v: unknown): unknown =>
  Array.isArray(v)
    ? v.map(stable)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.keys(v as object)
            .sort()
            .map((k) => [k, stable((v as Record<string, unknown>)[k])]),
        )
      : v;

const sameValue = (a: unknown, b: unknown): boolean =>
  a === b || JSON.stringify(stable(a)) === JSON.stringify(stable(b));

const STRING_TYPES = ["string"];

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
    if (def.readOnly) continue;
    if (resets.includes(key)) {
      patch[key] = null;
      continue;
    }
    if (def.type === "secret") {
      if (clears.includes(key)) {
        patch[key] = null;
        continue;
      }
      const next = form[key];
      if (typeof next === "string" && next.trim() !== "" && next !== MASK) patch[key] = next;
      continue;
    }
    if (!(key in form)) continue;
    let next = form[key];
    const current = values[key];
    if (!STRING_TYPES.includes(def.type)) {
      if (next === "" || next === null || next === undefined) {
        if (current?.source === "db") patch[key] = null;
        continue;
      }
      if ((def.type === "number" || def.type === "duration") && typeof next === "string") {
        const n = Number(next);
        if (next.trim() === "" || !Number.isFinite(n)) continue;
        next = n;
      }
    }
    if (!sameValue(next, current?.value)) patch[key] = next;
  }
  return patch;
}

const ENV_HINT = /\s*Set with ([A-Z0-9_ ,/or]+)\.\s*$/;

/**
 * Drops a trailing "Set with <ENV_KEY>." sentence from help text when it names only `env`. Used where the
 * env key is already the row label. Returns undefined when nothing is left. Sentences naming other or
 * additional keys are left untouched.
 */
export const stripEnvHint = (help: string | undefined, env: string | undefined): string | undefined => {
  if (!help) return undefined;
  const m = env ? ENV_HINT.exec(help) : null;
  if (!m) return help;
  const names = m[1].split(/\s*(?:,|\/|\bor\b)\s*/).filter(Boolean);
  if (names.length !== 1 || names[0] !== env) return help;
  return help.slice(0, m.index).trim() || undefined;
};
