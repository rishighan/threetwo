/**
 * Search page: searches ComicVine, Metron and GCD through core GraphQL `search` and marks hits wanted.
 * The query, sources, types and page live in the URL, so refresh and back work.
 */
import React, { FormEvent, ReactElement } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Badge, Button, EmptyState, Icon, PageHeader, SearchResultCard } from "../../ui/primitives";
import { SOURCE_NAMES, SourceMark } from "../../ui/primitives/SourceMark";
import { KIND } from "../../ui/primitives/SearchResultCard";
import { Field, Input, MultiSelect, OptionMark, formatMarkedOption, type MarkedOption } from "../../ui/forms";
import { surface } from "../../ui/foundations";
import { fetcher } from "../../../graphql/fetcher";
import {
  CARD_KINDS, LIMIT, SEARCH_QUERY, SOURCES, cardKind, hasNextPage, hitKey, hitSources, markWanted, unmarkWanted,
  type CardKind, type MarkState, type SearchHit, type SearchResult, type SearchVars, type Source,
} from "./search.api";

type Data = { search: SearchResult };
/** What the URL holds; an empty `sources` or `kinds` list means all. */
interface PageState {
  q: string;
  sources: Source[];
  kinds: CardKind[];
  page: number;
}

const PROBLEM: Record<string, string> = { timeout: "timed out", error: "failed", unconfigured: "is not configured" };
const MAX_PAGE = 50;
const SOURCE_OPTIONS: MarkedOption[] = SOURCES.map((s) => ({ value: s, label: SOURCE_NAMES[s], source: s }));
const KIND_OPTIONS: MarkedOption[] = CARD_KINDS.map((k) => ({ value: k, label: KIND[k].label, icon: KIND[k].icon }));
/** The selected options of a MultiSelect, and the values of its picked options. */
const selected = (options: MarkedOption[], values: string[]) => options.filter((o) => values.includes(o.value));
const valuesOf = <T extends string>(picked: readonly MarkedOption[]) => picked.map((o) => o.value as T);

/** The picks are shown as Badges, not chips; picked options stay in the menu so a click there removes them. */
const PICKED_BY_BADGE = { controlShouldRenderValue: false, hideSelectedOptions: false } as const;

/** The control's text: the placeholder when nothing is picked, else the count; the picks themselves are the Badges beneath. */
const summary = (all: string, n: number) => (n ? `${n} selected` : all);

/** The picked values as Badges under their MultiSelect (a source by its logo alone, a type by the card's kind glyph and label). */
const Picked = ({ picks }: { picks: MarkedOption[] }) =>
  picks.length > 0 && (
    <ul className="mt-2 flex flex-wrap gap-1.5">
      {picks.map((o) => (
        <li key={o.value}>
          {o.source ? <Badge size="sm"><SourceMark source={o.source} size="xs" colorClassName="text-current" /></Badge> : <Badge size="sm" icon={o.icon}>{o.label}</Badge>}
        </li>
      ))}
    </ul>
  );

/** Keeps the listed values of a comma-separated URL param that are in `allowed`, in `allowed` order. */
const list = <T extends string>(p: URLSearchParams, key: string, allowed: readonly T[]) =>
  allowed.filter((v) => (p.get(key) ?? "").split(",").includes(v));

/** Reads the page state from the URL; unknown values are dropped. */
const readParams = (p: URLSearchParams): PageState => {
  const page = Number(p.get("page"));
  return {
    q: (p.get("q") ?? "").trim(),
    sources: list(p, "sources", SOURCES),
    kinds: list(p, "kind", CARD_KINDS),
    page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
  };
};

/**
 * Core's `search` takes one kind: one selected type is sent as is; any other selection asks for all,
 * and the page keeps the selected types (see `shown`).
 */
const toVars = ({ q, sources, kinds, page }: PageState): SearchVars => ({
  q,
  kind: kinds.length === 1 ? kinds[0] : "all",
  sources: sources.length ? sources : [...SOURCES],
  limit: LIMIT,
  page,
});

export const Search = (): ReactElement => {
  const [params, setParams] = useSearchParams();
  const state = readParams(params);
  const vars = toVars(state);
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
  const update = (next: Partial<PageState>) => {
    const v = { ...state, page: 1, ...next };
    const out = new URLSearchParams({ q: v.q });
    if (v.sources.length) out.set("sources", v.sources.join(","));
    if (v.kinds.length) out.set("kind", v.kinds.join(","));
    if (v.page > 1) out.set("page", String(v.page));
    setParams(out);
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    update({ q: String(new FormData(e.currentTarget).get("q") ?? "").trim() });
  };

  const sources = selected(SOURCE_OPTIONS, state.sources);
  const kinds = selected(KIND_OPTIONS, state.kinds);
  const hits = data?.search.hits ?? [];
  const shown = hits.filter((h) => !state.kinds.length || state.kinds.includes(cardKind(h)));
  const problems = (data?.search.status ?? []).filter((s) => s.state !== "ok");

  return (
    <div>
      <header className={surface.band}>
        <div className="mx-auto max-w-screen-xl px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
          <PageHeader title="Search" subtitle="Find issues, trades and series on ComicVine, Metron and GCD, and mark them wanted." />
        </div>
      </header>

      <div className="mx-auto flex max-w-screen-xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <form role="search" onSubmit={onSubmit} className="mx-auto flex w-full max-w-2xl flex-col gap-4">
          <div className="flex">
            <Input key={vars.q} name="q" defaultValue={vars.q} aria-label="Search" maxLength={200} className="rounded-r-none" placeholder="Type an issue, trade or series name" />
            <Button variant="primary" type="submit" icon="icon-[solar--magnifer-bold-duotone]" className="rounded-l-none">
              <span className="sr-only">Search</span>
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Source">
              {({ id }) => (
                <>
                  <MultiSelect<MarkedOption> inputId={id} options={SOURCE_OPTIONS} {...PICKED_BY_BADGE} placeholder={summary("All sources", state.sources.length)} formatOptionLabel={(o) => <OptionMark source={o.source} />} value={sources} onChange={(o) => update({ sources: valuesOf<Source>(o) })} />
                  <Picked picks={sources} />
                </>
              )}
            </Field>
            <Field label="Type">
              {({ id }) => (
                <>
                  <MultiSelect<MarkedOption> inputId={id} options={KIND_OPTIONS} {...PICKED_BY_BADGE} placeholder={summary("All types", state.kinds.length)} formatOptionLabel={formatMarkedOption} value={kinds} onChange={(o) => update({ kinds: valuesOf<CardKind>(o) })} />
                  <Picked picks={kinds} />
                </>
              )}
            </Field>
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
        {data && shown.length === 0 && (
          <EmptyState icon="icon-[solar--magnifer-bold-duotone]" title={`No results for “${vars.q}”`} message="Try another spelling, or select more sources or types." />
        )}

        {(isLoading || shown.length > 0) && (
          // Cards are never narrower than the approved story's 14rem (w-56) slot.
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
            {isLoading
              ? Array.from({ length: 6 }, (_, i) => (
                  <li key={i}><SearchResultCard loading kind="issue" title="" sources={[]} /></li>
                ))
              : shown.map((h) => (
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
            <p className="text-xs text-slate-600 dark:text-slate-400">{shown.length} results on this page</p>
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
                disabled={!hasNextPage(hits, vars) || vars.page >= MAX_PAGE}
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
