import React, { ReactElement, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ISettingDef } from "threetwo-ui-typings";
import type { SettingsProps } from "../../../types";
import { GroupForm } from "./GroupForm";
import { CUSTOM_PANELS } from "./customPanels";
import { buildGroupTree, filterDefs, type GroupNode } from "./logic";
import {
  useDirectoryStatus,
  usePatchSettings,
  useSettingsRegistry,
  useSettingsValues,
  useTestGroup,
} from "./hooks";

const NO_DEFS: ISettingDef[] = [];

const groupOf = (def: ISettingDef): string =>
  def.group.split("/").filter((p) => p.trim() !== "").join("/") || "General";

const flatten = (nodes: GroupNode[]): GroupNode[] =>
  nodes.flatMap((n) => [n, ...flatten(n.children)]);

export const Settings = (_props: SettingsProps): ReactElement => {
  const [params, setParams] = useSearchParams();
  const registry = useSettingsRegistry();
  const valuesQ = useSettingsValues();
  const patch = usePatchSettings();
  const test = useTestGroup();
  const dirStatus = useDirectoryStatus();
  const [query, setQuery] = useState("");
  const [modifiedOnly, setModifiedOnly] = useState(false);
  const mainRef = useRef<HTMLElement>(null);

  const defs = registry.data?.defs ?? NO_DEFS;
  const values = valuesQ.data;
  const tree = useMemo(() => buildGroupTree(defs), [defs]);
  const nodes = useMemo(() => flatten(tree), [tree]);

  const sections = useMemo(() => {
    const m = new Map<string, typeof CUSTOM_PANELS>();
    for (const p of CUSTOM_PANELS) m.set(p.section, [...(m.get(p.section) ?? []), p]);
    return [...m.entries()];
  }, []);

  const selectedId = params.get("group");
  const focusKey = params.get("key");
  const firstWithDefs = nodes.find((n) => n.defs.length > 0)?.id;
  const activeId =
    selectedId && (nodes.some((n) => n.id === selectedId) || CUSTOM_PANELS.some((p) => p.id === selectedId))
      ? selectedId
      : firstWithDefs ?? CUSTOM_PANELS[0]?.id;
  const select = (id: string) => {
    setQuery("");
    setModifiedOnly(false);
    setParams({ group: id });
  };

  const filtering = query.trim() !== "" || modifiedOnly;

  // Scroll to and focus the deep-linked row once its form is rendered.
  const ready = !!values && !!registry.data;
  useEffect(() => {
    if (!ready || !focusKey || !mainRef.current) return;
    const row = Array.from(mainRef.current.querySelectorAll<HTMLElement>("[data-setting-key]")).find(
      (el) => el.dataset.settingKey === focusKey,
    );
    if (!row) return;
    row.scrollIntoView?.({ block: "center" });
    (row.querySelector<HTMLElement>("input,select,textarea") ?? row).focus();
  }, [ready, focusKey, activeId]);

  const badges: Record<string, string> = {};
  if (dirStatus.data?.comicsDirectory?.exists === false) badges["library.comicsDirectory"] = "missing";
  if (dirStatus.data?.userdataDirectory?.exists === false) badges["library.userdataDirectory"] = "missing";

  const renderGroup = (node: GroupNode, groupDefs: ISettingDef[]) => {
    if (!values || groupDefs.length === 0) return null;
    const hasTest = groupDefs.some((d) => d.test);
    return (
      <section key={node.id} className="mb-8">
        <h2 className="mb-3 text-xl font-semibold text-slate-700 dark:text-slate-200">{node.id}</h2>
        <GroupForm
          defs={groupDefs}
          values={values}
          badges={badges}
          onReload={() => valuesQ.refetch()}
          onSave={async (changes) => {
            await patch.mutateAsync({ baseVersion: values.version, changes });
          }}
          onTest={hasTest ? () => test.mutateAsync({ group: groupOf(groupDefs[0]) }) : undefined}
        />
      </section>
    );
  };

  const renderNav = (list: GroupNode[], depth = 0): ReactElement => (
    <ul className={depth ? "pl-4" : ""}>
      {list.map((n) => (
        <li key={n.id} className="mb-1">
          {n.defs.length > 0 ? (
            <button
              type="button"
              onClick={() => select(n.id)}
              aria-current={n.id === activeId ? "page" : undefined}
              className={`w-full rounded-md px-1 py-1 text-left hover:bg-white/50 dark:hover:bg-slate-700 ${
                n.id === activeId ? "font-semibold text-blue-600 dark:text-blue-400" : ""
              }`}
            >
              {n.label}
            </button>
          ) : (
            <span className="block px-1 py-1 text-xs font-semibold tracking-wide text-slate-500">{n.label}</span>
          )}
          {n.children.length > 0 && renderNav(n.children, depth + 1)}
        </li>
      ))}
    </ul>
  );

  let content: ReactElement | null;
  if (registry.isLoading || valuesQ.isLoading) content = <div>Loading...</div>;
  else if (registry.isError || valuesQ.isError || !values) content = <div role="alert">Error loading settings.</div>;
  else if (filtering) {
    const groups = nodes
      .map((n) => ({ n, f: filterDefs(n.defs, values.values, { query, modifiedOnly }) }))
      .filter(({ f }) => f.length > 0);
    content = groups.length ? <>{groups.map(({ n, f }) => renderGroup(n, f))}</> : <div>No matching settings.</div>;
  } else {
    const panel = CUSTOM_PANELS.find((p) => p.id === activeId);
    const node = nodes.find((n) => n.id === activeId);
    content = panel ? <panel.Component /> : node ? renderGroup(node, node.defs) : null;
  }

  return (
    <div>
      <section>
        <header className="bg-slate-200 dark:bg-slate-500">
          <div className="mx-auto max-w-screen-xl px-4 py-6 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">Settings</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-white">Configure ThreeTwo.</p>
          </div>
        </header>
        <div className="flex gap-8 px-12 py-6">
          <aside className="sticky top-6 max-h-[90vh] w-72 shrink-0 overflow-y-auto rounded-2xl border border-slate-200 bg-white/70 px-4 py-6 shadow-xl dark:border-slate-700 dark:bg-slate-800/60">
            <input
              type="search"
              placeholder="Search settings"
              aria-label="Search settings"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="mb-2 block w-full rounded-lg border border-gray-300 p-2 text-sm dark:bg-slate-700 dark:text-white"
            />
            <label className="mb-4 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={modifiedOnly} onChange={(e) => setModifiedOnly(e.target.checked)} />
              Modified only
            </label>
            <nav aria-label="Settings sections" className="text-slate-700 dark:text-slate-300">
              {renderNav(tree)}
              {sections.map(([section, panels]) => (
                <div key={section} className="mt-4">
                  <h3 className="mb-1 text-xs font-semibold tracking-wide text-slate-500">{section.toUpperCase()}</h3>
                  <ul>
                    {panels.map((p) => (
                      <li key={p.id} className="mb-1">
                        <button
                          type="button"
                          onClick={() => select(p.id)}
                          aria-current={p.id === activeId ? "page" : undefined}
                          className={`w-full rounded-md px-1 py-1 text-left hover:bg-white/50 dark:hover:bg-slate-700 ${
                            p.id === activeId ? "font-semibold text-blue-600 dark:text-blue-400" : ""
                          }`}
                        >
                          {p.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>
          <main ref={mainRef} className="flex-1 px-2 py-2">
            {content}
          </main>
        </div>
      </section>
    </div>
  );
};

export default Settings;
