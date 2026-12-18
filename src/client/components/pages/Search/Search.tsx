/**
 * Search page: searches ComicVine, Metron and GCD through core GraphQL `search` and marks hits wanted.
 * The query, sources, types and page live in the URL, so refresh and back work.
 */
import React, { FormEvent, ReactElement } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, Badge, Button, EmptyState, Icon, PageHeader, Pill, PublisherLogo, Skeleton } from "../../ui/primitives";
import Card from "../../ui/data-display/Carda";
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

/** The picked values as Badges under their MultiSelect (a source by its logo alone, a type by its kind glyph and label). */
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

/** Carda's preset for a hit: in library = imported, wanted = wanted, otherwise the neutral card. */
const preset = (h: SearchHit) => (h.owned ? "imported" : h.wanted ? "wanted" : undefined);

interface HitProps {
  hit: SearchHit;
  marking: boolean;
  onMarkWanted: () => void;
  onUnmarkWanted: () => void;
}

/** VolumeGroups' stacked-card treatment: three receding sheets under the card mark a series or a trade (many issues). */
const STACK = ["w-11/12 opacity-75", "w-10/12 opacity-50", "w-9/12 opacity-25"];

/** Shown as the Mark wanted button's tooltip on a series card. */
const SERIES_HINT = "All issues, including new ones";

/**
 * One hit as the app's comic card (Carda vertical-2, like the Dashboard). The type is the treatment: an issue is the plain card,
 * a series the stacked card, a trade the stacked card with a TPB Badge. Below the cover: the title; one muted line ("# N" for an issue, the publisher LOGO otherwise, nothing when there is no logo; the year follows the title in parentheses); then the source logos (xs: the size of RecentlyImported's ComicVine mark) at the left and the want action at the right.
 */
const Hit = ({ hit: h, marking, onMarkWanted, onUnmarkWanted }: HitProps) => {
  const kind = cardKind(h);
  const issueNumber = kind === "issue" && h.issueNumber;
  const publisher = kind !== "issue" && h.publisher;
  const possible = !!h.possibleMatch?.length;
  return (
    <div className="max-w-64" data-kind={kind}>
      <Card orientation="vertical-2" imageUrl={h.image ?? undefined} title={<h3>{h.kind === "issue" ? (h.volume?.name ?? h.title) : h.title}{h.year ? ` (${h.year})` : ""}</h3>} hasDetails cardState={preset(h)}>
        <div className="px-1">
          <div className="my-1 flex flex-row flex-wrap items-center gap-1 text-sm text-slate-600 empty:hidden dark:text-slate-800">
            {kind === "trade" && <Badge icon={KIND.trade.icon}>TPB</Badge>}
            {issueNumber && <Badge icon="icon-[solar--hashtag-bold-duotone]" glyph="sm">{issueNumber}</Badge>}
            {publisher && <PublisherLogo name={publisher} size="sm" decorative colorClassName="text-slate-900" />}
            {possible && <Badge icon="icon-[solar--question-circle-bold-duotone]" tone="warning">Possible match</Badge>}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 pb-3">
            <span className="flex items-center gap-1.5">
              {hitSources(h).map((s) => <SourceMark key={s} source={s} size="xs" colorClassName="text-slate-900" />)}
            </span>
            {h.owned ? (
              <Pill tone="success">In library</Pill>
            ) : h.wanted ? (
              <Button variant="secondary" size="sm" icon="icon-[solar--check-circle-bold]" loading={marking} onClick={onUnmarkWanted}>Remove from wanted</Button>
            ) : (
              <Button variant="primary" size="sm" icon="icon-[solar--add-circle-outline]" loading={marking} onClick={onMarkWanted} title={kind === "series" ? SERIES_HINT : undefined}>Mark wanted</Button>
            )}
          </div>
        </div>
      </Card>
      {kind !== "issue" && STACK.map((c) => <div key={c} aria-hidden="true" className={`mx-auto h-2 rounded-b bg-slate-900 ${c}`} />)}
    </div>
  );
};

/**
 * A loading result shaped like the card: cover, title, muted line, button. No card fill: on the light card (slate-200) a Skeleton
 * (slate-200) would vanish, and Carda's own no-cover box is the page colour in dark, which left only the body strip (the stray bar).
 */
const LoadingHit = () => (
  <div className="flex max-w-64 flex-col gap-2">
    <Skeleton className="aspect-[2/3] w-full rounded-md" />
    <Skeleton className="h-4 w-3/4" />
    <Skeleton className="h-3 w-1/2" />
    <Skeleton className="h-[30px] w-full rounded-md" />
  </div>
);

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
          // Cards are never narrower than 14rem.
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-4">
            {isLoading
              ? Array.from({ length: 6 }, (_, i) => (
                  <li key={i} aria-busy="true" aria-label="Loading result">
                    <LoadingHit />
                  </li>
                ))
              : shown.map((h) => (
                  <li key={hitKey(h)}>
                    <Hit
                      hit={h}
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
