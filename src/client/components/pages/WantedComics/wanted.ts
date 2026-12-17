/**
 * Wanted page data: a want record as the core `search.issue` (type "wanted") returns it, its derived state,
 * and the core `library.*` want actions it calls (the same helper as the Search page).
 */
import axios from "axios";
import { SEARCH_SERVICE_BASE_URI } from "../../../constants/endpoints";
import { postUnwant, postWantAction } from "../Search/search.api";
import type { PillTone } from "../../ui/primitives";

export interface Candidate {
  source: string;
  title: string;
  size?: number;
  seeders?: number;
  score?: number;
  id?: string;
}

export interface WantDoc {
  wanted?: {
    source?: string;
    volume?: { id?: number; name?: string } | null;
    issue?: { id?: number; issueNumber?: string; coverDate?: string } | null;
    lastSearch?: { at?: string; outcome?: "found" | "none" | "error"; candidates?: Candidate[] } | null;
    download?: { kind?: string; id?: string; error?: string } | null;
  };
  canonicalMetadata?: { format?: { value?: string } };
  sourcedMetadata?: { locg?: { id?: string; name?: string } };
}

export interface WantHit {
  _id: string;
  _source: WantDoc;
}

export type WantedState =
  | "Waiting"
  | "Searched: nothing found"
  | "Search error"
  | "Found, pick one"
  | "Downloading"
  | "Needs attention";

/** The Pill tone each state is shown with. */
export const STATE_TONE: Record<WantedState, PillTone> = {
  Waiting: "neutral",
  "Searched: nothing found": "neutral",
  "Search error": "danger",
  "Found, pick one": "warning",
  Downloading: "info",
  "Needs attention": "danger",
};

/** The want's state, derived from its record; nothing about it is stored. */
export const wantedState = ({ wanted = {} }: WantDoc): WantedState => {
  const { lastSearch, download } = wanted;
  if (download?.error) return "Needs attention";
  if (download) return "Downloading";
  if (!lastSearch) return "Waiting";
  if (lastSearch.outcome === "error") return "Search error";
  if (lastSearch.outcome === "found" && lastSearch.candidates?.length) return "Found, pick one";
  return "Searched: nothing found";
};

/** issue, trade, series or arc: `canonicalMetadata.format`, else issue when the want names an issue. */
export const wantKind = (doc: WantDoc): string =>
  doc.canonicalMetadata?.format?.value ?? (doc.wanted?.issue ? "issue" : "series");

/** "Batman #12"; a pull-list want has no volume and uses its LoCG name, which already carries the number. */
export const wantTitle = ({ wanted, sourcedMetadata }: WantDoc): string => {
  const volume = wanted?.volume?.name;
  if (!volume) return sourcedMetadata?.locg?.name ?? "Untitled";
  return wanted?.issue?.issueNumber ? `${volume} #${wanted.issue.issueNumber}` : volume;
};

/** The want identity core's want actions validate (see core utils/wanted.utils.ts validateWant). */
export const wantIdentity = (doc: WantDoc) => ({
  source: doc.wanted?.source,
  kind: wantKind(doc),
  volume: doc.wanted?.volume ?? undefined,
  issue: doc.wanted?.issue ?? undefined,
  locgId: doc.sourcedMetadata?.locg?.id,
});

/** The highest-scoring candidate (the list is stored best first, but this does not rely on it); none when nothing has a score. */
export const bestCandidate = (list: Candidate[]) =>
  list.reduce<Candidate | undefined>((best, c) => (c.score != null && c.score > (best?.score ?? -Infinity) ? c : best), undefined);

/** Wants per page: core's largest page size. */
export const PAGE_SIZE = 100;

const ACTION_FIRST: WantedState[] = ["Found, pick one", "Needs attention", "Downloading"];

/** Rows that need the user (or are in flight) first; the rest keep their order. */
export const actionFirst = (hits: WantHit[]): WantHit[] => {
  const rank = (h: WantHit) => {
    const i = ACTION_FIRST.indexOf(wantedState(h._source));
    return i < 0 ? ACTION_FIRST.length : i;
  };
  return [...hits].sort((a, b) => rank(a) - rank(b));
};

export const fetchWanted = async (page: number): Promise<WantHit[]> =>
  (
    await axios.post(`${SEARCH_SERVICE_BASE_URI}/searchIssue`, {
      query: {},
      pagination: { size: PAGE_SIZE, from: (page - 1) * PAGE_SIZE },
      type: "wanted",
      trigger: "wantedComicsPage",
    })
  ).data?.hits?.hits ?? [];

export const pickCandidate = ({ doc, candidate }: { doc: WantDoc; candidate: Candidate }) =>
  postWantAction("pickWantedCandidate", { ...wantIdentity(doc), candidateId: candidate.id });

export const removeWant = (doc: WantDoc) => postUnwant(wantIdentity(doc));
