/**
 * Search page data: the core GraphQL `search` query and the `library.*` want calls (also used by the Wanted page).
 */
import axios from "axios";
import { LIBRARY_SERVICE_BASE_URI } from "../../../constants/endpoints";
import type { SearchHitKind, SourceMarkKey } from "../../ui/primitives";

export const SOURCES = ["comicvine", "metron", "gcd"] as const;
export type Source = (typeof SOURCES)[number];
export const KINDS = ["all", "issue", "trade", "series"] as const;
export type Kind = (typeof KINDS)[number];
/** The types a user can pick (the card kinds); core's `kind` takes one of them or "all". */
export const CARD_KINDS = ["issue", "trade", "series"] as const satisfies readonly SearchHitKind[];
export type CardKind = (typeof CARD_KINDS)[number];
/** Hits per source per page (core caps it at 50): one page holds up to LIMIT x sources hits. */
export const LIMIT = 20;

export interface SearchHit {
  source: Source;
  kind: "issue" | "series";
  ids: Partial<Record<Source, number>>;
  title: string;
  issueNumber?: string | null;
  year?: number | null;
  coverDate?: string | null;
  publisher?: string | null;
  format?: string | null;
  volume?: { id: number; name?: string | null } | null;
  image?: string | null;
  url?: string | null;
  raw?: Partial<Record<Source, unknown>> | null;
  possibleMatch?: string[] | null;
  owned: boolean;
  wanted: boolean;
}
export type SourceState = "ok" | "timeout" | "error" | "unconfigured";
export interface SearchResult {
  hits: SearchHit[];
  status: { source: Source; state: SourceState }[];
}
export interface SearchVars {
  q: string;
  kind: Kind;
  sources: Source[];
  limit: number;
  page: number;
}

export const SEARCH_QUERY = `
  query Search($q: String!, $kind: String, $sources: [String!], $limit: Int, $page: Int) {
    search(q: $q, kind: $kind, sources: $sources, limit: $limit, page: $page) {
      hits {
        source kind ids title issueNumber year coverDate publisher format
        volume { id name }
        image url raw possibleMatch owned wanted
      }
      status { source state }
    }
  }
`;

/** Stable per-hit key: source, kind and the id in that source. */
export const hitKey = (h: SearchHit) => `${h.source}:${h.kind}:${h.ids[h.source]}`;

/**
 * Whether another page can exist. The merged hits are all the page sees of each source's raw page, so:
 * issue and trade searches are filtered by format after fetching (a full ComicVine page can show few hits): always
 * maybe. Otherwise a source that returned `limit` hits (counting hits merged from it) may have more.
 */
export const hasNextPage = (hits: SearchHit[], { kind, sources, limit }: Pick<SearchVars, "kind" | "sources" | "limit">) =>
  kind === "issue" || kind === "trade" || sources.some((s) => hits.filter((h) => h.ids[s] !== undefined).length >= limit);

/** The card's kind: a series, else a trade when the source guessed one, else an issue. */
export const cardKind = (h: SearchHit): SearchHitKind =>
  h.kind === "series" ? "series" : h.format === "trade" ? "trade" : "issue";

/** Every source the hit was merged from, its own first. */
export const hitSources = (h: SearchHit) =>
  [h.source, ...Object.keys(h.ids).filter((s) => s !== h.source)] as SourceMarkKey[];

/** The `library.markWanted` input for a hit (see core utils/wanted.utils.ts validateWant). */
export const toWant = (h: SearchHit) => {
  const id = h.ids[h.source];
  const kind = cardKind(h);
  const raw = h.raw?.[h.source];
  if (kind === "series") {
    return { source: h.source, kind, volume: { id, name: h.title, url: h.url, image: h.image }, raw };
  }
  return {
    source: h.source,
    kind,
    volume: { id: h.volume?.id, name: h.volume?.name },
    issue: { id, issueNumber: h.issueNumber, coverDate: h.coverDate },
    raw,
  };
};

export type MarkState = "created" | "exists" | "owned";

/** Posts a want body to a core `library.*` want action; resolves to the reply's `state`. */
export const postWantAction = async (action: "markWanted" | "unmarkWanted" | "pickWantedCandidate", want: object) =>
  (await axios.post(`${LIBRARY_SERVICE_BASE_URI}/${action}`, want)).data?.state;

/** Posts any validated want body to `library.markWanted` (the one wanted write path). */
export const postWant = (want: object): Promise<MarkState> => postWantAction("markWanted", want);

/** Posts the same want body to `library.unmarkWanted`. */
export const postUnwant = (want: object): Promise<"absent" | "cleared" | "removed"> => postWantAction("unmarkWanted", want);

export const markWanted = (h: SearchHit) => postWant(toWant(h));
export const unmarkWanted = (h: SearchHit) => postUnwant(toWant(h));
