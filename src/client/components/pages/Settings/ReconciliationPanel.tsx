import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ConflictResolutionStrategy,
  useGetUserPreferencesQuery,
  useUpdateUserPreferencesMutation,
} from "../../../graphql/generated";
import type { GetUserPreferencesQuery, UserPreferencesInput } from "../../../graphql/generated";
import { Button, SectionHeading, Spinner } from "../../ui/primitives";
import { Field, Input, Select, Toggle } from "../../ui/forms";
import { border, status, text } from "../../ui/foundations";

const eyebrow = "text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400";

const USER_ID = "default";
type Prefs = NonNullable<GetUserPreferencesQuery["userPreferences"]>;

interface Draft {
  conflictResolution: ConflictResolutionStrategy;
  threshold: string;
  preferRecent: boolean;
  autoMerge: { enabled: boolean; onImport: boolean; onMetadataUpdate: boolean };
  priorities: {
    source: Prefs["sourcePriorities"][number]["source"];
    priority: string;
    enabled: boolean;
    fieldOverrides?: { field: string; priority: number }[];
  }[];
}

const toDraft = (p: Prefs): Draft => ({
  conflictResolution: p.conflictResolution,
  threshold: String(p.minConfidenceThreshold),
  preferRecent: p.preferRecent,
  autoMerge: {
    enabled: p.autoMerge.enabled,
    onImport: p.autoMerge.onImport,
    onMetadataUpdate: p.autoMerge.onMetadataUpdate,
  },
  priorities: p.sourcePriorities.map((s) => ({
    source: s.source,
    priority: String(s.priority),
    enabled: s.enabled,
    // carried through untouched: the server replaces rows wholesale and would drop them otherwise
    ...(s.fieldOverrides ? { fieldOverrides: s.fieldOverrides.map((o) => ({ field: o.field, priority: o.priority })) } : {}),
  })),
});

const validate = (d: Draft): string | null => {
  const t = Number(d.threshold);
  if (d.threshold.trim() === "" || !Number.isFinite(t) || t < 0 || t > 1) {
    return "Minimum confidence threshold must be a number between 0 and 1.";
  }
  for (const r of d.priorities) {
    if (!Number.isInteger(Number(r.priority)) || r.priority.trim() === "") {
      return `Priority for ${r.source} must be a whole number.`;
    }
    if (Number(r.priority) < 1) return `Priority for ${r.source} must be at least 1.`;
  }
  return null;
};

/** Build a payload containing only the fields that differ from the server copy. */
const diff = (p: Prefs, d: Draft): UserPreferencesInput => {
  const out: UserPreferencesInput = {};
  if (d.conflictResolution !== p.conflictResolution) out.conflictResolution = d.conflictResolution;
  if (Number(d.threshold) !== p.minConfidenceThreshold) out.minConfidenceThreshold = Number(d.threshold);
  if (d.preferRecent !== p.preferRecent) out.preferRecent = d.preferRecent;
  const a = p.autoMerge;
  if (
    d.autoMerge.enabled !== a.enabled ||
    d.autoMerge.onImport !== a.onImport ||
    d.autoMerge.onMetadataUpdate !== a.onMetadataUpdate
  ) {
    out.autoMerge = { ...d.autoMerge };
  }
  const rows = d.priorities.map((r) => ({
    source: r.source,
    priority: Number(r.priority),
    enabled: r.enabled,
    ...(r.fieldOverrides ? { fieldOverrides: r.fieldOverrides } : {}),
  }));
  const same =
    rows.length === p.sourcePriorities.length &&
    rows.every((r, i) => {
      const s = p.sourcePriorities[i];
      return r.source === s.source && r.priority === s.priority && r.enabled === s.enabled;
    });
  if (!same) out.sourcePriorities = rows;
  return out;
};

export const ReconciliationPanel = () => {
  const queryClient = useQueryClient();
  const query = useGetUserPreferencesQuery({ userId: USER_ID });
  const mutation = useUpdateUserPreferencesMutation({
    onSuccess: () => queryClient.invalidateQueries({ queryKey: useGetUserPreferencesQuery.getKey({ userId: USER_ID }) }),
  });
  const prefs = query.data?.userPreferences ?? null;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (prefs) setDraft(toDraft(prefs));
  }, [prefs]);

  if (query.isLoading) return <Spinner size="lg" label="Loading reconciliation preferences..." />;
  if (query.isError) {
    return (
      <p role="alert" className={`rounded-lg px-4 py-3 text-sm ${status.danger}`}>
        Failed to load preferences: {(query.error as Error)?.message}
      </p>
    );
  }
  if (!prefs || !draft)
    return (
      <p role="alert" className={`rounded-lg px-4 py-3 text-sm ${status.warning}`}>
        No reconciliation preferences are available.
      </p>
    );

  const changes = diff(prefs, draft);
  const dirty = Object.keys(changes).length > 0;
  const set = (patch: Partial<Draft>) => {
    setDraft({ ...draft, ...patch });
    setError(null);
    mutation.reset();
  };

  const save = () => {
    const invalid = validate(draft);
    if (invalid) {
      setError(invalid);
      return;
    }
    mutation.mutate({ userId: USER_ID, preferences: changes });
  };

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <SectionHeading>Reconciliation</SectionHeading>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Conflict resolution">
          {(c) => (
            <Select
              {...c}
              value={draft.conflictResolution}
              onChange={(e) => set({ conflictResolution: e.target.value as ConflictResolutionStrategy })}
            >
              {Object.values(ConflictResolutionStrategy).map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Minimum confidence threshold" help="Between 0 and 1.">
          {(c) => (
            <Input
              {...c}
              type="number"
              step="0.05"
              value={draft.threshold}
              onChange={(e) => set({ threshold: e.target.value })}
            />
          )}
        </Field>
        <Field label="Prefer recent">
          {(c) => <Toggle {...c} checked={draft.preferRecent} onChange={(v) => set({ preferRecent: v })} />}
        </Field>
      </div>
      <fieldset className={`rounded-lg border p-4 ${border.base}`}>
        <legend className={`px-1 ${eyebrow}`}>Auto-merge</legend>
        <div className="grid gap-4 sm:grid-cols-3">
          {(
            [
              ["enabled", "Auto-merge enabled"],
              ["onImport", "Auto-merge on import"],
              ["onMetadataUpdate", "Auto-merge on metadata update"],
            ] as const
          ).map(([key, label]) => (
            <Field key={key} label={label}>
              {(c) => (
                <Toggle
                  {...c}
                  checked={draft.autoMerge[key]}
                  onChange={(v) => set({ autoMerge: { ...draft.autoMerge, [key]: v } })}
                />
              )}
            </Field>
          ))}
        </div>
      </fieldset>
      <fieldset className={`rounded-lg border p-4 ${border.base}`}>
        <legend className={`px-1 ${eyebrow}`}>Source priorities (lower number wins)</legend>
        <div className={`divide-y divide-slate-200 dark:divide-slate-700`}>
          {draft.priorities.map((row, i) => (
            <div key={row.source} className="flex items-center gap-4 py-2 first:pt-0 last:pb-0">
              <span className={`flex-1 text-sm font-medium ${text.secondary}`}>{row.source}</span>
              <div className="w-24">
                <Input
                  type="number"
                  aria-label={`${row.source} priority`}
                  value={row.priority}
                  onChange={(e) =>
                    set({ priorities: draft.priorities.map((r, j) => (j === i ? { ...r, priority: e.target.value } : r)) })
                  }
                />
              </div>
              <Toggle
                aria-label={`${row.source} enabled`}
                checked={row.enabled}
                onChange={(v) =>
                  set({ priorities: draft.priorities.map((r, j) => (j === i ? { ...r, enabled: v } : r)) })
                }
              />
            </div>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className={`rounded-lg px-4 py-3 text-sm ${status.danger}`}>
          {error}
        </p>
      )}
      {mutation.isError && (
        <p role="alert" className={`rounded-lg px-4 py-3 text-sm ${status.danger}`}>
          Save failed: {(mutation.error as Error)?.message}
        </p>
      )}
      {mutation.isSuccess && !dirty && (
        <p role="status" className={`rounded-lg px-4 py-3 text-sm ${status.success}`}>
          Saved.
        </p>
      )}
      <div className={`flex items-center gap-3 border-t pt-4 ${border.base}`}>
        <Button
          type="submit"
          variant="primary"
          icon="icon-[solar--diskette-bold-duotone]"
          disabled={!dirty}
          loading={mutation.isPending}
        >
          {mutation.isPending ? "Saving..." : "Save"}
        </Button>
      </div>
    </form>
  );
};

export default ReconciliationPanel;
