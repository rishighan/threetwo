/**
 * Pull-list item -> `library.markWanted` input. The LoCG comic id is the number in the item URL (`/comic/<id>`);
 * variants share it (`?variant=<id>` is ignored).
 */
export const locgIdFromUrl = (url?: string | null): string | null => /\/comic\/(\d+)/.exec(url ?? "")?.[1] ?? null;

interface PullListItem {
  name?: string | null;
  publisher?: string | null;
  cover?: string | null;
  url?: string | null;
}

/** The want body for an item, or null when its URL carries no LoCG id (it cannot be deduplicated). */
export const toLocgWant = (item: PullListItem) => {
  const locgId = locgIdFromUrl(item.url);
  if (!locgId) return null;
  return {
    source: "locg",
    kind: "issue",
    locgId,
    issue: { id: Number(locgId), issueNumber: /#(\S+)/.exec(item.name ?? "")?.[1] },
    raw: { name: item.name, publisher: item.publisher, cover: item.cover, url: item.url },
  };
};
