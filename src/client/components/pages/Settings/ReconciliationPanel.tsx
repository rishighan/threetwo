import React, { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  ConflictResolutionStrategy,
  useGetUserPreferencesQuery,
  useUpdateUserPreferencesMutation,
} from "../../../graphql/generated";
import type { GetUserPreferencesQuery, UserPreferencesInput } from "../../../graphql/generated";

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

  if (query.isLoading) return <p>Loading reconciliation preferences...</p>;
  if (query.isError) {
    return <p role="alert" className="text-red-600">Failed to load preferences: {(query.error as Error)?.message}</p>;
  }
  if (!prefs || !draft) return <p role="alert">No reconciliation preferences are available.</p>;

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
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <h2 className="text-lg font-semibold">Reconciliation</h2>
      <div>
        <label htmlFor="rec-strategy" className="block text-sm font-medium">Conflict resolution</label>
        <select
          id="rec-strategy"
          value={draft.conflictResolution}
          onChange={(e) => set({ conflictResolution: e.target.value as ConflictResolutionStrategy })}
        >
          {Object.values(ConflictResolutionStrategy).map((v) => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="rec-threshold" className="block text-sm font-medium">Minimum confidence threshold</label>
        <input
          id="rec-threshold"
          type="number"
          step="0.05"
          value={draft.threshold}
          onChange={(e) => set({ threshold: e.target.value })}
        />
      </div>
      <div>
        <label>
          <input type="checkbox" checked={draft.preferRecent} onChange={(e) => set({ preferRecent: e.target.checked })} />{" "}
          Prefer recent
        </label>
      </div>
      <fieldset>
        <legend className="text-sm font-medium">Auto-merge</legend>
        {(
          [
            ["enabled", "Auto-merge enabled"],
            ["onImport", "Auto-merge on import"],
            ["onMetadataUpdate", "Auto-merge on metadata update"],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <label>
              <input
                type="checkbox"
                checked={draft.autoMerge[key]}
                onChange={(e) => set({ autoMerge: { ...draft.autoMerge, [key]: e.target.checked } })}
              />{" "}
              {label}
            </label>
          </div>
        ))}
      </fieldset>
      <fieldset>
        <legend className="text-sm font-medium">Source priorities (lower number wins)</legend>
        {draft.priorities.map((row, i) => (
          <div key={row.source} className="flex items-center gap-3">
            <span className="w-48">{row.source}</span>
            <input
              type="number"
              aria-label={`${row.source} priority`}
              value={row.priority}
              onChange={(e) =>
                set({ priorities: draft.priorities.map((r, j) => (j === i ? { ...r, priority: e.target.value } : r)) })
              }
            />
            <input
              type="checkbox"
              aria-label={`${row.source} enabled`}
              checked={row.enabled}
              onChange={(e) =>
                set({ priorities: draft.priorities.map((r, j) => (j === i ? { ...r, enabled: e.target.checked } : r)) })
              }
            />
          </div>
        ))}
      </fieldset>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {mutation.isError && (
        <p role="alert" className="text-red-600">Save failed: {(mutation.error as Error)?.message}</p>
      )}
      {mutation.isSuccess && !dirty && <p role="status">Saved.</p>}
      <button type="submit" disabled={!dirty || mutation.isPending}>
        {mutation.isPending ? "Saving..." : "Save"}
      </button>
    </form>
  );
};

export default ReconciliationPanel;
