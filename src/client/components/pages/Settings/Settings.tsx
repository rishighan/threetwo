import React, { ReactElement, useEffect, useId, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import type { ISettingDef } from "threetwo-ui-typings";
import type { SettingsProps } from "../../../types";
import { Button, PageHeader, SectionHeading, Spinner, eyebrowClass as eyebrow } from "../../ui/primitives";
import { Input, Toggle } from "../../ui/forms";
import { border, status, surface, text } from "../../ui/foundations";
import { GroupForm } from "./GroupForm";
import { CUSTOM_PANELS } from "./customPanels";
import { buildGroupTree, filterDefs, splitPanels, type GroupNode } from "./logic";
import {
  useDirectoryStatus,
  usePatchSettings,
  useSettingsRegistry,
  useSettingsValues,
  useTestGroup,
} from "./hooks";

const NO_DEFS: ISettingDef[] = [];

/** Content card: base surface, hairline border, soft shadow (matches the app's slate panels). */
const card = `rounded-xl border p-6 shadow-sm ${border.base} ${surface.base}`;

const groupOf = (def: ISettingDef): string =>
  def.group.split("/").filter((p) => p.trim() !== "").join("/") || "General";

const flatten = (nodes: GroupNode[]): GroupNode[] =>
  nodes.flatMap((n) => [n, ...flatten(n.children)]);

/** Top-level groups whose rows are labelled by their environment variable key instead of the human label. */
const ENV_LABEL_GROUPS: ReadonlySet<string> = new Set(["Library"]);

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
  const modifiedId = useId();
  const headingBase = useId();

  const defs = registry.data?.defs ?? NO_DEFS;
  const values = valuesQ.data;
  const tree = useMemo(() => buildGroupTree(defs), [defs]);
  const nodes = useMemo(() => flatten(tree), [tree]);

  const { nested, rest } = useMemo(() => splitPanels(tree, CUSTOM_PANELS), [tree]);
  const sections = useMemo(() => {
    const m = new Map<string, typeof CUSTOM_PANELS>();
    for (const p of rest) m.set(p.section, [...(m.get(p.section) ?? []), p]);
    return [...m.entries()];
  }, [rest]);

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
    (row.querySelector<HTMLElement>("input,select,textarea,[role=switch]") ?? row).focus();
  }, [ready, focusKey, activeId]);

  const badges: Record<string, string> = {};
  if (dirStatus.data?.comicsDirectory?.exists === false) badges["library.comicsDirectory"] = "missing";
  if (dirStatus.data?.userdataDirectory?.exists === false) badges["library.userdataDirectory"] = "missing";

  const renderGroup = (node: GroupNode, groupDefs: ISettingDef[]) => {
    if (!values || groupDefs.length === 0) return null;
    const hasTest = groupDefs.some((d) => d.test);
    return (
      <section key={node.id} aria-labelledby={`${headingBase}-${node.id.replace(/\W+/g, "-")}`} className={`${card} w-full max-w-2xl`}>
        <SectionHeading id={`${headingBase}-${node.id.replace(/\W+/g, "-")}`}>{node.id.split("/").join(" / ")}</SectionHeading>
        <GroupForm
          defs={groupDefs}
          values={values}
          badges={badges}
          labelByEnv={ENV_LABEL_GROUPS.has(node.id.split("/")[0])}
          onReload={() => valuesQ.refetch()}
          onSave={async (changes) => {
            await patch.mutateAsync({ baseVersion: values.version, changes });
          }}
          onTest={hasTest ? () => test.mutateAsync({ group: groupOf(groupDefs[0]) }) : undefined}
        />
      </section>
    );
  };

  /** Nav entry: the selected one is a raised (secondary) pill, the rest are ghost. */
  const navItem = (id: string, label: string) => (
    <Button
      variant={id === activeId ? "secondary" : "ghost"}
      size="md"
      onClick={() => select(id)}
      aria-current={id === activeId ? "page" : undefined}
      className="w-full"
    >
      <span className="flex-1 text-left">{label}</span>
    </Button>
  );

  const renderNav = (list: GroupNode[], depth = 0, extra: typeof CUSTOM_PANELS = []): ReactElement => (
    <ul className={depth ? `ml-3 space-y-0.5 border-l pl-2 ${border.base}` : "space-y-0.5"}>
      {list.map((n) => (
        <li key={n.id}>
          {n.defs.length > 0 ? (
            navItem(n.id, n.label)
          ) : (
            <span className={`${eyebrow} block px-3 pt-4 pb-1.5`}>{n.label}</span>
          )}
          {(n.children.length > 0 || nested[n.id]) && renderNav(n.children, depth + 1, nested[n.id])}
        </li>
      ))}
      {extra.map((p) => (
        <li key={p.id}>{navItem(p.id, p.label)}</li>
      ))}
    </ul>
  );

  let content: ReactElement | null;
  if (registry.isLoading || valuesQ.isLoading)
    content = (
      <div className={`${card} flex justify-center`}>
        <Spinner size="lg" label="Loading..." />
      </div>
    );
  else if (registry.isError || valuesQ.isError || !values)
    content = (
      <div role="alert" className={`rounded-lg px-4 py-3 text-sm ${status.danger}`}>
        Error loading settings.
      </div>
    );
  else if (filtering) {
    const groups = nodes
      .map((n) => ({ n, f: filterDefs(n.defs, values.values, { query, modifiedOnly }) }))
      .filter(({ f }) => f.length > 0);
    content = groups.length ? (
      <div className="space-y-6">{groups.map(({ n, f }) => renderGroup(n, f))}</div>
    ) : (
      <div className={`${card} text-center text-sm ${text.muted}`}>No matching settings.</div>
    );
  } else {
    const panel = CUSTOM_PANELS.find((p) => p.id === activeId);
    const node = nodes.find((n) => n.id === activeId);
    content = panel ? (
      <section
        aria-label={panel.label}
        className={`${card} w-full ${panel.id === "System/Service Status" ? "" : "max-w-4xl"}`}
      >
        <panel.Component />
      </section>
    ) : node ? (
      renderGroup(node, node.defs)
    ) : null;
  }

  return (
    <div className="mx-auto max-w-screen-xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <PageHeader title="Settings" subtitle="Configure ThreeTwo." />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <aside
          className={`shrink-0 rounded-xl border p-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:w-72 lg:overflow-y-auto ${border.base} ${surface.subtle}`}
        >
          <div className="relative mb-3">
            <i
              aria-hidden="true"
              className="icon-[solar--magnifer-bold-duotone] pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            />
            <Input
              type="search"
              placeholder="Search settings"
              aria-label="Search settings"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="mb-4 flex items-center justify-between gap-2 px-1">
            <label htmlFor={modifiedId} className={`text-sm font-medium ${text.secondary}`}>
              Modified only
            </label>
            <Toggle id={modifiedId} checked={modifiedOnly} onChange={setModifiedOnly} />
          </div>
          <nav aria-label="Settings sections" className={`border-t pt-2 ${border.base}`}>
            {renderNav(tree)}
            {sections.map(([section, panels]) => (
              <div key={section} className="mt-3">
                <p className={`${eyebrow} px-3 pt-4 pb-1.5`}>{section}</p>
                <ul className="space-y-0.5">
                  {panels.map((p) => (
                    <li key={p.id}>{navItem(p.id, p.label)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>
        <main ref={mainRef} className="min-w-0 flex-1">
          {content}
        </main>
      </div>
    </div>
  );
};

export default Settings;
