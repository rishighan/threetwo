/**
 * Search page: searches ComicVine, Metron and GCD through core GraphQL `search` and marks hits wanted.
 * The query, kind, sources and page live in the URL, so refresh and back work.
 */
import React, { FormEvent, ReactElement } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Button, EmptyState, Icon, PageHeader, SearchResultCard, SourceMark } from "../../ui/primitives";
import { SOURCE_NAMES } from "../../ui/primitives/SourceMark";
import { ChoiceChip, Input, Select } from "../../ui/forms";
import { surface } from "../../ui/foundations";
import { fetcher } from "../../../graphql/fetcher";
import {
  KINDS, LIMIT, SEARCH_QUERY, SOURCES, cardKind, hitKey, hitSources, markWanted, unmarkWanted,
  type Kind, type MarkState, type SearchHit, type SearchResult, type SearchVars, type Source,
} from "./search.api";

type Data = { search: SearchResult };

const KIND_LABEL: Record<Kind, string> = { all: "All", issue: "Issue", trade: "Trade", series: "Series" };
const PROBLEM: Record<string, string> = { timeout: "timed out", error: "failed", unconfigured: "is not configured" };
const MAX_PAGE = 50;

/** Reads the search state from the URL; unknown values fall back to the defaults. */
const readParams = (p: URLSearchParams): SearchVars => {
  const kind = p.get("kind") as Kind;
  const sources = SOURCES.filter((s) => (p.get("sources") ?? "").split(",").includes(s));
  const page = Number(p.get("page"));
  return {
    q: (p.get("q") ?? "").trim(),
    kind: KINDS.includes(kind) ? kind : "all",
    sources: sources.length ? sources : [...SOURCES],
    limit: LIMIT,
    page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
  };
};

export const Search = (): ReactElement => {
  const [params, setParams] = useSearchParams();
  const vars = readParams(params);
  const queryKey = ["search", vars];
  const queryClient = useQueryClient();

  const { data, error, isLoading } = useQuery({
    queryKey,
    queryFn: fetcher<Data, SearchVars>(SEARCH_QUERY, vars),
    enabled: vars.q !== "",
  });

  const patchHit = (hit: SearchHit, patch: Partial<SearchHit>) =>
    queryClient.setQueryData<Data>(queryKey, (old) =>
      old && {
        search: { ...old.search, hits: old.search.hits.map((h) => (hitKey(h) === hitKey(hit) ? { ...h, ...patch } : h)) },
      },
    );
  const mark = useMutation({
    mutationFn: markWanted,
    onSuccess: (state: MarkState, hit: SearchHit) => patchHit(hit, { owned: state === "owned", wanted: state !== "owned" }),
  });
  const unmark = useMutation({
    mutationFn: unmarkWanted,
    onSuccess: (_state, hit: SearchHit) => patchHit(hit, { wanted: false }),
  });
  const busy = (m: typeof mark | typeof unmark, h: SearchHit) =>
    m.isPending && m.variables !== undefined && hitKey(m.variables) === hitKey(h);

  /** Writes the changes to the URL; any change but the page goes back to page 1. */
  const update = (next: Partial<Pick<SearchVars, "q" | "kind" | "sources" | "page">>) => {
    const v = { ...vars, page: 1, ...next };
    const out = new URLSearchParams({ q: v.q });
    if (v.kind !== "all") out.set("kind", v.kind);
    if (v.sources.length < SOURCES.length) out.set("sources", v.sources.join(","));
    if (v.page > 1) out.set("page", String(v.page));
    setParams(out);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    update({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
  };

  /** Flips one source, keeping SOURCES order. */
  const toggleSource = (s: Source) =>
    update({ sources: SOURCES.filter((x) => (x === s) !== vars.sources.includes(x)) });

  const hits = data?.search.hits ?? [];
  const problems = (data?.search.status ?? []).filter((s) => s.state !== "ok");

  return (
    <div>
      <header className={surface.band}>
        <div className="mx-auto max-w-screen-xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
          <PageHeader title="Search" subtitle="Find issues, trades and series on ComicVine, Metron and GCD, and mark them wanted." />
        </div>
      </header>

      <div className="mx-auto flex max-w-screen-xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <form role="search" onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex w-full max-w-xl flex-row">
            <div className="relative flex flex-1">
              <Icon icon="icon-[solar--magnifer-bold-duotone]" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-500 dark:text-slate-400" />
              <Input key={vars.q} name="q" defaultValue={vars.q} aria-label="Search" maxLength={200} className="rounded-r-none pl-10" placeholder="Type an issue, trade or series name" />
            </div>
            <Button variant="primary" type="submit" className="rounded-l-none">Search</Button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <fieldset className="flex min-w-0 flex-row gap-2">
              <legend className="sr-only">Sources</legend>
              {SOURCES.map((s) => (
                <ChoiceChip
                  key={s}
                  type="checkbox"
                  label={<SourceMark source={s} size="xs" colorClassName="" />}
                  checked={vars.sources.includes(s)}
                  // The last selected source stays selected: a search needs at least one.
                  disabled={vars.sources.length === 1 && vars.sources[0] === s}
                  onChange={() => toggleSource(s)}
                />
              ))}
            </fieldset>
            <div className="w-40">
              <Select aria-label="Kind" value={vars.kind} onChange={(e) => update({ kind: e.target.value as Kind })}>
                {KINDS.map((k) => (
                  <option key={k} value={k}>{KIND_LABEL[k]}</option>
                ))}
              </Select>
            </div>
          </div>
        </form>

        {error && <Alert tone="danger" title="Search failed">{error.message}</Alert>}
        {mark.error && <Alert tone="danger" title="Could not mark wanted">{mark.error.message}</Alert>}
        {unmark.error && <Alert tone="danger" title="Could not remove from wanted">{unmark.error.message}</Alert>}
        {problems.length > 0 && (
          <Alert tone="warning">
            {problems.map((s) => `${SOURCE_NAMES[s.source]} ${PROBLEM[s.state]}`).join("; ")}. Showing results from the other sources.
          </Alert>
        )}

        {vars.q === "" && (
          <EmptyState icon="icon-[solar--magnifer-bold-duotone]" title="Search for a comic" message="Type an issue, trade or series name above." />
        )}
        {data && hits.length === 0 && (
          <EmptyState icon="icon-[solar--magnifer-bold-duotone]" title={`No results for “${vars.q}”`} message="Try another spelling, or select more sources." />
        )}

        {(isLoading || hits.length > 0) && (
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {isLoading
              ? Array.from({ length: 6 }, (_, i) => (
                  <li key={i}><SearchResultCard loading kind="issue" title="" sources={[]} /></li>
                ))
              : hits.map((h) => (
                  <li key={hitKey(h)}>
                    <SearchResultCard
                      kind={cardKind(h)}
                      title={h.kind === "issue" ? (h.volume?.name ?? h.title) : h.title}
                      issueNumber={h.issueNumber}
                      year={h.year}
                      publisher={h.publisher}
                      sources={hitSources(h)}
                      image={h.image}
                      possibleMatch={h.possibleMatch}
                      owned={h.owned}
                      wanted={h.wanted}
                      marking={busy(mark, h) || busy(unmark, h)}
                      onMarkWanted={() => mark.mutate(h)}
                      onUnmarkWanted={() => unmark.mutate(h)}
                    />
                  </li>
                ))}
          </ul>
        )}

        {data && (
          <div className="text-sm text-slate-800 dark:text-slate-200">
            <div className="mb-1">Page {vars.page}</div>
            <p className="text-xs text-slate-600 dark:text-slate-400">{hits.length} results on this page</p>
            <div className="mt-3 inline-flex flex-row">
              <button
                onClick={() => update({ page: vars.page - 1 })}
                aria-label="Previous page"
                disabled={vars.page === 1}
                className="rounded-l border-r border-slate-600 bg-slate-300 px-2 py-1 dark:bg-slate-400"
              >
                <Icon icon="icon-[solar--arrow-left-linear]" />
              </button>
              <button
                onClick={() => update({ page: vars.page + 1 })}
                aria-label="Next page"
                // A close guess: a source with a full page (LIMIT hits) may have more; merged hits can hide one.
                disabled={hits.length < LIMIT || vars.page >= MAX_PAGE}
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

export default Search;
