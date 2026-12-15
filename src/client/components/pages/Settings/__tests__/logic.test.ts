import type { ISettingDef, ISettingValueView } from "threetwo-ui-typings";
import {
  stripEnvHint,
  buildGroupTree,
  splitPanels,
  buildPatch,
  filterDefs,
  isModified,
  MASK,
} from "../logic";

const def = (o: Partial<ISettingDef> & { key: string }): ISettingDef =>
  ({ group: "G", label: o.key, type: "string", apply: "live", ...o }) as ISettingDef;
const val = (value: unknown, source: ISettingValueView["source"] = "env"): ISettingValueView => ({
  value,
  source,
});

describe("buildGroupTree", () => {
  it("nests sub-groups with full-path ids and merges shared groups", () => {
    const a = def({ key: "a", group: "Metadata sources" });
    const b = def({ key: "b", group: "Metadata sources/Metron" });
    const c = def({ key: "c", group: "Metadata sources" });
    const d = def({ key: "d", group: "Other" });
    const tree = buildGroupTree([a, b, c, d]);
    expect(tree.map((n) => n.id)).toEqual(["Metadata sources", "Other"]);
    expect(tree[0].defs).toEqual([a, c]);
    expect(tree[0].children).toHaveLength(1);
    expect(tree[0].children[0]).toMatchObject({
      id: "Metadata sources/Metron",
      label: "Metron",
      defs: [b],
    });
  });
  it("keeps defs with empty/blank groups under General, and trailing slash under A", () => {
    const defs = ["", "/", " "].map((g, i) => def({ key: `e${i}`, group: g }));
    const gen = def({ key: "g", group: "General" });
    const tree = buildGroupTree([...defs, gen, def({ key: "t", group: "A/" })]);
    expect(tree.map((n) => n.id)).toEqual(["General", "A"]);
    expect(tree[0].label).toBe("General");
    expect(tree[0].defs.map((d) => d.key)).toEqual(["e0", "e1", "e2", "g"]);
    expect(tree[1].defs.map((d) => d.key)).toEqual(["t"]);
    expect(tree[1].children).toEqual([]);
  });
  it("creates intermediate nodes with no defs", () => {
    const tree = buildGroupTree([def({ key: "x", group: "A/B" })]);
    expect(tree[0]).toMatchObject({ id: "A", label: "A", defs: [] });
    expect(tree[0].children[0].id).toBe("A/B");
  });
});

describe("isModified", () => {
  it("is true only for source db", () => {
    expect(isModified(def({ key: "a" }), val(1, "db"))).toBe(true);
    expect(isModified(def({ key: "a" }), val(1, "env"))).toBe(false);
    expect(isModified(def({ key: "a" }), undefined)).toBe(false);
  });
});

describe("filterDefs", () => {
  const defs = [
    def({ key: "alpha.url", label: "Server", help: "Base address" }),
    def({ key: "beta", label: "Other" }),
  ];
  const values = { "alpha.url": val("x", "db"), beta: val("y") };
  it("matches label, key, help case-insensitively", () => {
    const q = (query: string) =>
      filterDefs(defs, values, { query, modifiedOnly: false }).map((d) => d.key);
    expect(q("SERVER")).toEqual(["alpha.url"]);
    expect(q("ALPHA.")).toEqual(["alpha.url"]);
    expect(q("base ADDR")).toEqual(["alpha.url"]);
    expect(q("zzz")).toEqual([]);
  });
  it("empty or whitespace query returns everything; missing help is safe", () => {
    expect(filterDefs(defs, values, { query: "", modifiedOnly: false })).toHaveLength(2);
    expect(filterDefs(defs, values, { query: "   ", modifiedOnly: false })).toHaveLength(2);
    expect(filterDefs(defs, values, { query: "other", modifiedOnly: false })).toHaveLength(1);
  });
  it("modifiedOnly keeps source db", () => {
    expect(
      filterDefs(defs, values, { query: "", modifiedOnly: true }).map((d) => d.key),
    ).toEqual(["alpha.url"]);
  });
});

describe("buildPatch", () => {
  it("omits unchanged and readOnly, includes changed", () => {
    const defs = [
      def({ key: "s", type: "string" }),
      def({ key: "n", type: "number" }),
      def({ key: "ro", readOnly: true }),
      def({ key: "same" }),
    ];
    const values = { s: val("a"), n: val(1), ro: val("r"), same: val("z") };
    expect(buildPatch(defs, values, { s: "b", n: 1, ro: "changed", same: "z" }, [], [])).toEqual({ s: "b" });
    expect(buildPatch(defs, values, { n: 2 }, [], [])).toEqual({ n: 2 });
  });
  it("compares lists and json by deep equality", () => {
    const defs = [def({ key: "l", type: "list" }), def({ key: "j", type: "json" })];
    const values = { l: val(["a", "b"]), j: val({ x: { y: 1 } }) };
    expect(buildPatch(defs, values, { l: ["a", "b"], j: { x: { y: 1 } } }, [], [])).toEqual({});
    expect(buildPatch(defs, values, { l: ["a"], j: { x: { y: 2 } } }, [], [])).toEqual({
      l: ["a"],
      j: { x: { y: 2 } },
    });
  });
  it("secrets are sent only when non-empty and not the mask", () => {
    const defs = [def({ key: "p", type: "secret" })];
    const values = { p: { hasValue: true, source: "db" as const } };
    expect(buildPatch(defs, values, { p: MASK }, [], [])).toEqual({});
    expect(buildPatch(defs, values, { p: "••••••" }, [], [])).toEqual({});
    expect(buildPatch(defs, values, { p: "" }, [], [])).toEqual({});
    expect(buildPatch(defs, values, { p: undefined }, [], [])).toEqual({});
    expect(buildPatch(defs, values, { p: 5 }, [], [])).toEqual({});
    expect(buildPatch(defs, values, { p: "new" }, [], [])).toEqual({ p: "new" });
  });
  it("clears -> null for secrets, resets -> null for any key", () => {
    const defs = [def({ key: "p", type: "secret" }), def({ key: "s" })];
    const values = { p: { hasValue: true, source: "db" as const }, s: val("a", "db") };
    expect(buildPatch(defs, values, { p: MASK, s: "a" }, ["s"], ["p"])).toEqual({ p: null, s: null });
    expect(buildPatch(defs, values, { p: "new" }, [], ["p"])).toEqual({ p: null });
  });
  it("clears is ignored for non-secrets", () => {
    const defs = [def({ key: "s" })];
    expect(buildPatch(defs, { s: val("a") }, { s: "a" }, [], ["s"])).toEqual({});
  });
  it("never sends a readOnly key, even in resets", () => {
    const defs = [def({ key: "ro", readOnly: true }), def({ key: "s" })];
    expect(buildPatch(defs, { ro: val("r", "db") }, {}, ["ro"], ["ro"])).toEqual({});
  });
  it("cleared non-string fields reset when source is db, else are omitted", () => {
    for (const type of ["number", "boolean", "duration", "list", "json"] as const) {
      const defs = [def({ key: "k", type })];
      for (const empty of ["", null, undefined]) {
        expect(buildPatch(defs, { k: val(1, "db") }, { k: empty }, [], [])).toEqual({ k: null });
        expect(buildPatch(defs, { k: val(1, "env") }, { k: empty }, [], [])).toEqual({});
        expect(buildPatch(defs, { k: val(1, "default") }, { k: empty }, [], [])).toEqual({});
      }
    }
  });
  it("string-typed fields send an empty string when it differs", () => {
    const defs = [def({ key: "s" })];
    expect(buildPatch(defs, { s: val("a") }, { s: "" }, [], [])).toEqual({ s: "" });
  });
  it("coerces numeric strings for number/duration and compares as numbers", () => {
    const defs = [def({ key: "n", type: "number" }), def({ key: "d", type: "duration" })];
    const values = { n: val(1), d: val(5) };
    expect(buildPatch(defs, values, { n: "1", d: "5" }, [], [])).toEqual({});
    expect(buildPatch(defs, values, { n: "2.5", d: "7" }, [], [])).toEqual({ n: 2.5, d: 7 });
    expect(buildPatch(defs, values, { n: "abc", d: "Infinity" }, [], [])).toEqual({});
  });
  it("whitespace-only secret is not sent", () => {
    const defs = [def({ key: "p", type: "secret" })];
    expect(buildPatch(defs, {}, { p: "   " }, [], [])).toEqual({});
  });
  it("json/list comparison ignores object key order", () => {
    const defs = [def({ key: "j", type: "json" })];
    const values = { j: val({ a: 1, b: { c: 2, d: 3 } }) };
    expect(buildPatch(defs, values, { j: { b: { d: 3, c: 2 }, a: 1 } }, [], [])).toEqual({});
  });
  it("omits a form value equal to the current value of an env/default row", () => {
    const defs = [def({ key: "e" }), def({ key: "f" })];
    const values = { e: val("x", "env"), f: val("y", "default") };
    expect(buildPatch(defs, values, { e: "x", f: "y" }, [], [])).toEqual({});
  });
  it("cleared url/path/enum fields reset when source is db, else are omitted", () => {
    for (const type of ["url", "path", "enum"] as const) {
      const defs = [def({ key: "k", type })];
      for (const empty of ["", null, undefined]) {
        expect(buildPatch(defs, { k: val("x", "db") }, { k: empty }, [], [])).toEqual({ k: null });
        expect(buildPatch(defs, { k: val("x", "env") }, { k: empty }, [], [])).toEqual({});
        expect(buildPatch(defs, { k: val("x", "default") }, { k: empty }, [], [])).toEqual({});
      }
    }
  });
  it("cleared string field still sends an empty string", () => {
    expect(buildPatch([def({ key: "s" })], { s: val("a", "db") }, { s: "" }, [], [])).toEqual({ s: "" });
  });
  it("passes boolean/list/json values through unchanged", () => {
    const defs = [def({ key: "b", type: "boolean" }), def({ key: "l", type: "list" }), def({ key: "j", type: "json" })];
    const values = { b: val(true), l: val(["a"]), j: val({ a: 1 }) };
    const form = { b: false, l: ["a", "b"], j: { a: 2 } };
    expect(buildPatch(defs, values, form, [], [])).toEqual(form);
  });
});

describe("stripEnvHint", () => {
  it("strips a trailing sentence naming only the env key", () => {
    expect(stripEnvHint("Folder. Set with A_B.", "A_B")).toBe("Folder.");
  });
  it("returns undefined when nothing is left", () => {
    expect(stripEnvHint("Set with A_B.", "A_B")).toBeUndefined();
    expect(stripEnvHint(undefined, "A_B")).toBeUndefined();
  });
  it("leaves help alone with no match, other keys, or extra keys", () => {
    expect(stripEnvHint("Plain help.", "A_B")).toBe("Plain help.");
    expect(stripEnvHint("Folder. Set with OTHER.", "A_B")).toBe("Folder. Set with OTHER.");
    expect(stripEnvHint("Folder. Set with A_B or C_D.", "A_B")).toBe("Folder. Set with A_B or C_D.");
    expect(stripEnvHint("Set with A_B. More.", "A_B")).toBe("Set with A_B. More.");
    expect(stripEnvHint("Set with A_B.", undefined)).toBe("Set with A_B.");
  });
});

describe("splitPanels", () => {
  it("nests panels under an existing ancestor node and leaves the rest", () => {
    const tree = buildGroupTree([def({ key: "a", group: "Acquisition/AirDC++" }), def({ key: "b", group: "Library" })]);
    const hubs = { id: "Acquisition/AirDC++/Hubs" };
    const rec = { id: "Reconciliation" };
    const flush = { id: "System/Flush DB" };
    const { nested, rest } = splitPanels(tree, [hubs, rec, flush]);
    expect(nested).toEqual({ "Acquisition/AirDC++": [hubs] });
    expect(rest).toEqual([rec, flush]);
  });
  it("does not nest a panel whose id equals a node id", () => {
    const tree = buildGroupTree([def({ key: "a", group: "Library" })]);
    expect(splitPanels(tree, [{ id: "Library" }]).rest).toHaveLength(1);
  });
});
