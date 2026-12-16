/**
 * UI field configuration for the metadata reconciler.
 *
 * Each entry maps a CanonicalMetadata field key to:
 *   - label        Display name shown in the reconciler table
 *   - group        Which section the field belongs to
 *   - renderAs     How the field's cell is rendered (drives component selection)
 *   - comicInfoKey The ComicInfo.xml v1 key this field exports to, or null if
 *                  the field has no v1 equivalent (shown with a badge in the UI)
 *
 * The order of entries within each group controls row order in the table.
 */

export type RenderType =
  | "scalar"      // Single string/number — click to select
  | "date"        // ISO date string — click to select
  | "longtext"    // Multi-line text — click to select, expandable preview
  | "image"       // Cover image — thumbnail grid picker
  | "array"       // Flat list of strings with source badges
  | "arcs"        // [{name, number}] — arc name + position number
  | "universes"   // [{name, designation}] — universe name + designation
  | "credits"     // [{name, role}] — role-grouped, toggleable list
  | "seriesInfo"  // Structured series object — rendered as sub-fields
  | "prices"      // [{country, amount, currency}]
  | "gtin"        // {isbn, upc}
  | "reprints"    // [{description}]
  | "urls"        // [{url, primary}]
  | "externalIDs" // [{source, externalId, primary}]

export type FieldGroup =
  | "Identity"
  | "Publication"
  | "Credits"
  | "Story"
  | "Identifiers & links"

/**
 * Ordered list of groups: controls section order in the reconciler drawer. Groups are by meaning (what the comic is,
 * when and how it was published, who made it, what it is about, how to find it elsewhere).
 */
export const FIELD_GROUPS: FieldGroup[] = [
  "Identity",
  "Publication",
  "Credits",
  "Story",
  "Identifiers & links",
]

export interface FieldConfig {
  label: string
  group: FieldGroup
  renderAs: RenderType
  /**
   * ComicInfo.xml v1 key this field maps to on export.
   * null means the field is not exported to ComicInfo v1.
   */
  comicInfoKey: string | null
}

/**
 * Master field registry for the reconciler.
 * Keys match CanonicalMetadata field names from the core-service GraphQL schema.
 */
export const FIELD_CONFIG: Record<string, FieldConfig> = {
  // ── Identity ──────────────────────────────────────────────────────────────
  series: {
    label: "Series",
    group: "Identity",
    renderAs: "scalar",
    comicInfoKey: "series",
  },
  volume: {
    label: "Volume",
    group: "Identity",
    renderAs: "scalar",
    comicInfoKey: null,
  },
  issueNumber: {
    label: "Issue Number",
    group: "Identity",
    renderAs: "scalar",
    comicInfoKey: "number",
  },
  title: {
    label: "Title",
    group: "Identity",
    renderAs: "scalar",
    comicInfoKey: null,
  },
  collectionTitle: {
    label: "Collection Title",
    group: "Identity",
    renderAs: "scalar",
    comicInfoKey: null,
  },
  seriesInfo: {
    label: "Series Info",
    group: "Identity",
    renderAs: "seriesInfo",
    comicInfoKey: null,
  },

  // ── Publication ───────────────────────────────────────────────────────────
  publisher: {
    label: "Publisher",
    group: "Publication",
    renderAs: "scalar",
    comicInfoKey: "publisher",
  },
  imprint: {
    label: "Imprint",
    group: "Publication",
    renderAs: "scalar",
    comicInfoKey: null,
  },
  coverDate: {
    label: "Cover Date",
    group: "Publication",
    renderAs: "date",
    comicInfoKey: null,
  },
  storeDate: {
    label: "Store Date",
    group: "Publication",
    renderAs: "date",
    comicInfoKey: null,
  },
  publicationDate: {
    label: "Publication Date",
    group: "Publication",
    renderAs: "date",
    comicInfoKey: null,
  },
  language: {
    label: "Language",
    group: "Publication",
    renderAs: "scalar",
    comicInfoKey: "languageiso",
  },
  format: {
    label: "Format",
    group: "Publication",
    renderAs: "scalar",
    comicInfoKey: null,
  },
  pageCount: {
    label: "Page Count",
    group: "Publication",
    renderAs: "scalar",
    comicInfoKey: "pagecount",
  },
  ageRating: {
    label: "Age Rating",
    group: "Publication",
    renderAs: "scalar",
    comicInfoKey: null,
  },
  prices: {
    label: "Prices",
    group: "Publication",
    renderAs: "prices",
    comicInfoKey: null,
  },
  communityRating: {
    label: "Community Rating",
    group: "Publication",
    renderAs: "scalar",
    comicInfoKey: null,
  },

  // ── Credits ───────────────────────────────────────────────────────────────
  creators: {
    label: "Credits",
    group: "Credits",
    renderAs: "credits",
    comicInfoKey: null,
  },

  // ── Story ─────────────────────────────────────────────────────────────────
  description: {
    label: "Description",
    group: "Story",
    renderAs: "longtext",
    comicInfoKey: "summary",
  },
  notes: {
    label: "Notes",
    group: "Story",
    renderAs: "longtext",
    comicInfoKey: "notes",
  },
  storyArcs: {
    label: "Story Arcs",
    group: "Story",
    renderAs: "arcs",
    comicInfoKey: null,
  },
  stories: {
    label: "Stories",
    group: "Story",
    renderAs: "array",
    comicInfoKey: null,
  },
  characters: {
    label: "Characters",
    group: "Story",
    renderAs: "array",
    comicInfoKey: null,
  },
  teams: {
    label: "Teams",
    group: "Story",
    renderAs: "array",
    comicInfoKey: null,
  },
  locations: {
    label: "Locations",
    group: "Story",
    renderAs: "array",
    comicInfoKey: null,
  },
  universes: {
    label: "Universes",
    group: "Story",
    renderAs: "universes",
    comicInfoKey: null,
  },
  genres: {
    label: "Genres",
    group: "Story",
    renderAs: "array",
    comicInfoKey: "genre",
  },
  tags: {
    label: "Tags",
    group: "Story",
    renderAs: "array",
    comicInfoKey: null,
  },
  reprints: {
    label: "Reprints",
    group: "Story",
    renderAs: "reprints",
    comicInfoKey: null,
  },
  coverImage: {
    label: "Cover Image",
    group: "Story",
    renderAs: "image",
    comicInfoKey: null,
  },

  // ── Identifiers & links ───────────────────────────────────────────────────
  gtin: {
    label: "ISBN / UPC",
    group: "Identifiers & links",
    renderAs: "gtin",
    comicInfoKey: null,
  },
  externalIDs: {
    label: "Source IDs",
    group: "Identifiers & links",
    renderAs: "externalIDs",
    comicInfoKey: null,
  },
  urls: {
    label: "URLs",
    group: "Identifiers & links",
    renderAs: "urls",
    comicInfoKey: "web",
  },
} as const
