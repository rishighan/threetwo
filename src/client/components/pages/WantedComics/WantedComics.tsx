/**
 * Wanted page: every want with its derived state. A want with candidates and no download lists them for a manual
 * pick (core `library.pickWantedCandidate`); any want can be removed (`library.unmarkWanted`).
 */
import React, { ReactElement, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import prettyBytes from "pretty-bytes";
import { Alert, Badge, Button, EmptyState, Icon, PageHeader, Pill, Spinner, type PillTone } from "../../ui/primitives";
import { KIND } from "../../ui/primitives/SearchResultCard";
import { surface, text } from "../../ui/foundations";
import {
  PAGE_SIZE, actionFirst, bestCandidate, fetchWanted, pickCandidate, removeWant, wantKind, wantTitle, wantedState,
  type Candidate, type WantHit, type WantedState,
} from "./wanted";

const KIND_BADGE: Record<string, { label: string; icon: string }> = {
  ...KIND,
  arc: { label: "Arc", icon: "icon-[solar--routing-2-bold-duotone]" },
};
const STATE_TONE: Record<WantedState, PillTone> = {
  Waiting: "neutral",
  "Searched: nothing found": "neutral",
  "Search error": "danger",
  "Found, pick one": "warning",
  Downloading: "info",
  "Needs attention": "danger",
};
const SOURCE_WORD: Record<string, string> = { "dc++": "DC++", prowlarr: "Prowlarr" };

/** "Prowlarr · 120 MB · 15 seeders · score 87", skipping what the candidate lacks. */
const candidateFacts = (c: Candidate) =>
  [
    SOURCE_WORD[c.source] ?? c.source,
    c.size != null && prettyBytes(c.size),
    c.seeders != null && `${c.seeders} seeders`,
    c.score != null && `score ${c.score}`,
  ].filter(Boolean).join(" · ");

export const WantedComics = (): ReactElement => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const queryKey = ["wanted", page];
  const { data = [], error, isLoading } = useQuery({ queryKey, queryFn: () => fetchWanted(page) });
  const hits = actionFirst(data);

  /** Replaces one want in the cache (the search index can lag behind core's write). */
  const patchHit = (id: string, next: (h: WantHit) => WantHit[]) =>
    queryClient.setQueryData<WantHit[]>(queryKey, (old) => old?.flatMap((h) => (h._id === id ? next(h) : [h])));

  const pick = useMutation({
    mutationFn: ({ hit, candidate }: { hit: WantHit; candidate: Candidate }) => pickCandidate({ doc: hit._source, candidate }),
    onSuccess: (_r, { hit, candidate }) =>
      patchHit(hit._id, (h) => [
        { ...h, _source: { ...h._source, wanted: { ...h._source.wanted, download: { kind: candidate.source === "dc++" ? "dc++" : "torrent" } } } },
      ]),
  });
  const remove = useMutation({
    mutationFn: (hit: WantHit) => removeWant(hit._source),
    onSuccess: (_r, hit) => patchHit(hit._id, () => []),
  });

  return (
    <div>
      <header className={surface.band}>
        <div className="mx-auto max-w-screen-xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
          <PageHeader title="Wanted" subtitle="Comics you marked wanted, and where each one is on its way to the library." />
        </div>
      </header>

      <div className="mx-auto flex max-w-screen-xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {error && <Alert tone="danger" title="Could not load the wanted list">{error.message}</Alert>}
        {pick.error && <Alert tone="danger" title="Could not start the download">{pick.error.message}</Alert>}
        {remove.error && <Alert tone="danger" title="Could not remove from wanted">{remove.error.message}</Alert>}
        {isLoading && <Spinner label="Loading wanted comics" />}
        {!isLoading && !error && hits.length === 0 && (
          <EmptyState icon="icon-[solar--bookmark-bold-duotone]" title="Nothing wanted yet" message="Mark issues, trades or series wanted from Search." />
        )}

        <ul className="divide-y divide-slate-200 dark:divide-slate-500">
          {hits.map((hit) => {
            const doc = hit._source;
            const state = wantedState(doc);
            const kind = KIND_BADGE[wantKind(doc)] ?? KIND_BADGE.issue;
            const candidates = doc.wanted?.lastSearch?.candidates ?? [];
            const best = bestCandidate(candidates);
            const showing = open === hit._id && state === "Found, pick one";
            return (
              <li key={hit._id} className="flex flex-col gap-3 py-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`font-medium ${text.primary}`}>{wantTitle(doc)}</span>
                  <Badge size="sm" icon={kind.icon}>{kind.label}</Badge>
                  <Pill tone={STATE_TONE[state]} pulse={state === "Downloading"}>{state}</Pill>
                  {state === "Needs attention" && <span className={`text-sm ${text.secondary}`}>{doc.wanted?.download?.error}</span>}
                  <div className="ml-auto flex gap-2">
                    {state === "Found, pick one" && (
                      <Button size="sm" variant="secondary" aria-expanded={showing} onClick={() => setOpen(showing ? null : hit._id)}>
                        {showing ? "Hide candidates" : `Show ${candidates.length} candidates`}
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      loading={remove.isPending && remove.variables?._id === hit._id}
                      onClick={() => remove.mutate(hit)}
                    >
                      Remove from wanted
                    </Button>
                  </div>
                </div>

                {showing && (
                  <ol aria-label={`Candidates for ${wantTitle(doc)}`} className="flex flex-col gap-2">
                    {candidates.map((c) => (
                      <li key={`${c.source}:${c.id ?? c.title}`} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-500">
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm break-words ${text.primary}`}>{c.title}</p>
                          <p className={`text-xs ${text.muted}`}>{candidateFacts(c)}</p>
                        </div>
                        {c === best && <Badge size="sm" tone="success" icon="icon-[solar--star-bold-duotone]">Best match</Badge>}
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={!c.id || pick.isPending}
                          loading={pick.isPending && pick.variables?.candidate === c}
                          onClick={() => pick.mutate({ hit, candidate: c })}
                        >
                          Pick
                        </Button>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            );
          })}
        </ul>

        {(page > 1 || data.length === PAGE_SIZE) && (
          <div className={`text-sm ${text.primary}`}>
            <div className="mb-1">Page {page}</div>
            {data.length === PAGE_SIZE && (
              <p className={`text-xs ${text.muted}`}>Showing {PAGE_SIZE} wants on this page; the rest are on the next page.</p>
            )}
            <div className="mt-3 inline-flex flex-row">
              <button
                onClick={() => setPage(page - 1)}
                aria-label="Previous page"
                disabled={page === 1}
                className="rounded-l border-r border-slate-600 bg-slate-300 px-2 py-1 dark:bg-slate-400"
              >
                <Icon icon="icon-[solar--arrow-left-linear]" />
              </button>
              <button
                onClick={() => setPage(page + 1)}
                aria-label="Next page"
                disabled={data.length < PAGE_SIZE}
                className="rounded-r bg-slate-300 px-2 py-1 dark:bg-slate-400"
              >
                <Icon icon="icon-[solar--arrow-right-linear]" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WantedComics;
