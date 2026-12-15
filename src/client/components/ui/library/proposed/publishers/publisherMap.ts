/**
 * PROPOSED (not approved). Publisher normalisation map: canonical id -> name, aliases, monochrome logo, provenance.
 *
 * Logos are standalone SVG files in `src/client/assets/publishers/<id>.svg` (single path, `fill="currentColor"`).
 * Each was fetched from Wikimedia Commons (file marked "Public domain" / PD-textlogo, below the threshold of
 * originality) on 2026-12-15 and converted mechanically: transforms baked in, page-size clip rectangles dropped, all
 * shapes merged into one path. Where the original is a coloured block with lettering in a second colour (Marvel, Image,
 * Dark Horse, Vertigo) the lettering is a hole (even-odd) in the single shape, so it shows the surface behind it.
 * Nothing is drawn or traced by hand. A publisher with `logo: null` renders as text ("No logo yet").
 *
 * Trademark: the names and marks belong to their owners. They are used here only to identify the publisher in a
 * personal library app, not to imply endorsement.
 */

export interface PublisherLogoFile {
  /** File name inside `src/client/assets/publishers/`. */
  file: string;
  /** viewBox width / height, so the logo can reserve its width before the SVG loads. */
  aspect: number;
}

export interface PublisherSource {
  url: string;
  licence: string;
  fetched: string;
  /** Anything the owner should know about the conversion or the mark. */
  note?: string;
}

export interface PublisherEntry {
  id: string;
  name: string;
  /** Other spellings seen in ComicVine, Metron, GCD, ComicInfo.xml and file tags. Matching ignores case, punctuation and a trailing Comics/Inc./LLC. */
  aliases: string[];
  logo: PublisherLogoFile | null;
  /** null when there is no logo. */
  source: PublisherSource | null;
  /** Why there is no logo (null when there is one). */
  missingReason: string | null;
}

const FETCHED = "2026-12-15";
const PD = "Public domain (Wikimedia Commons, PD-textlogo; trademarked)";
const commons = (file: string, note?: string): PublisherSource => ({
  url: `https://commons.wikimedia.org/wiki/File:${file}`,
  licence: PD,
  fetched: FETCHED,
  note,
});
const NO_FREE = "No clean public-domain or CC0 monochrome SVG found on Wikimedia Commons or simple-icons.";

export const PUBLISHERS: PublisherEntry[] = [
  // Library publishers first (see LIBRARY_SNAPSHOT), then the majors.
  {
    id: "idw",
    name: "IDW Publishing",
    aliases: ["IDW", "IDW Publishing", "IDW Comics", "IDW Entertainment"],
    logo: { file: "idw.svg", aspect: 2.068 },
    source: commons("IDW_Publishing_logo.svg", "Earlier IDW Publishing logo (single dark-blue colour). The 2025 mark is multi-colour and was not used."),
    missingReason: null,
  },
  {
    id: "marvel",
    name: "Marvel Comics",
    aliases: ["Marvel", "Marvel Comics", "Marvel Entertainment", "Marvel Worldwide", "Marvel Comics Group"],
    logo: { file: "marvel.svg", aspect: 2.209 },
    source: commons("Marvel-Comics-Logo.svg", "File redirects to Marvel_logo_(2000-2012).svg. Red box with white lettering: lettering is a hole in one shape."),
    missingReason: null,
  },
  {
    id: "dc",
    name: "DC Comics",
    aliases: ["DC", "D.C. Comics", "DC Comics", "DC Entertainment", "DC Comics Inc"],
    logo: { file: "dc.svg", aspect: 1 },
    source: commons("DC_Comics_logo.svg", "2016 'DC bullet' mark, already a single colour."),
    missingReason: null,
  },
  {
    id: "image",
    name: "Image Comics",
    aliases: ["Image", "Image Comics", "Image Comics Inc"],
    logo: { file: "image.svg", aspect: 0.459 },
    source: commons("Image_Comics_logo.svg", "Black shape with off-white 'image' lettering: lettering is a hole in one shape."),
    missingReason: null,
  },
  {
    id: "dark-horse",
    name: "Dark Horse Comics",
    aliases: ["Dark Horse", "Dark Horse Comics", "Dark Horse Books", "Dark Horse Manga"],
    logo: { file: "dark-horse.svg", aspect: 1.808 },
    source: commons("Dark_Horse_Comics_wordmark.svg", "Black block with lettering knocked out."),
    missingReason: null,
  },
  { id: "boom", name: "BOOM! Studios", aliases: ["BOOM! Studios", "Boom Studios", "Boom", "BOOM! Box"], logo: null, source: null, missingReason: NO_FREE },
  {
    id: "dynamite",
    name: "Dynamite Entertainment",
    aliases: ["Dynamite", "Dynamite Entertainment", "Dynamite Comics"],
    logo: null,
    source: null,
    missingReason: "Only Commons file found (Dynamite.svg) is CC BY-SA 3.0, which needs attribution and share-alike; not used.",
  },
  {
    id: "valiant",
    name: "Valiant Entertainment",
    aliases: ["Valiant", "Valiant Entertainment", "Valiant Comics"],
    logo: null,
    source: null,
    missingReason: "Only Commons file found (Valiant-logo.svg) is CC BY-SA 4.0, which needs attribution and share-alike; not used.",
  },
  {
    id: "archie",
    name: "Archie Comics",
    aliases: ["Archie", "Archie Comics", "Archie Comic Publications", "Archie Comic Publications Inc"],
    logo: null,
    source: null,
    missingReason: "Colour only: the Commons logo (1987) uses gradients and several colours; a silhouette would not be legible.",
  },
  { id: "oni", name: "Oni Press", aliases: ["Oni Press", "Oni"], logo: null, source: null, missingReason: NO_FREE },
  { id: "fantagraphics", name: "Fantagraphics", aliases: ["Fantagraphics", "Fantagraphics Books"], logo: null, source: null, missingReason: NO_FREE },
  { id: "top-cow", name: "Top Cow", aliases: ["Top Cow", "Top Cow Productions", "Topcow"], logo: null, source: null, missingReason: NO_FREE },
  {
    id: "vertigo",
    name: "Vertigo",
    aliases: ["Vertigo", "Vertigo Comics", "DC Vertigo"],
    logo: { file: "vertigo.svg", aspect: 2.249 },
    source: commons("Vertigo-Comics-Logo.svg", "Black block with white lettering: lettering is a hole in one shape, so it relies on the surface behind it. Kept separate from DC."),
    missingReason: null,
  },
  {
    id: "viz",
    name: "VIZ Media",
    aliases: ["VIZ Media", "Viz", "Viz Media LLC", "VIZ Comics", "Viz Communications"],
    logo: { file: "viz.svg", aspect: 5.226 },
    source: commons("Viz_Media_2017_logo.svg", "Single red colour in the original."),
    missingReason: null,
  },
  { id: "kodansha", name: "Kodansha", aliases: ["Kodansha", "Kodansha Comics", "Kodansha USA", "Kodansha America"], logo: null, source: null, missingReason: NO_FREE },
  { id: "seven-seas", name: "Seven Seas Entertainment", aliases: ["Seven Seas", "Seven Seas Entertainment"], logo: null, source: null, missingReason: NO_FREE },
  { id: "titan", name: "Titan Comics", aliases: ["Titan", "Titan Comics", "Titan Books", "Titan Publishing"], logo: null, source: null, missingReason: NO_FREE },
  {
    id: "abrams-comicarts",
    name: "Abrams ComicArts",
    aliases: ["Abrams ComicArts", "Abrams Comic Arts", "Abrams", "Abrams Books"],
    logo: null,
    source: null,
    missingReason: "Only Commons file found (Abrams.svg) is CC BY 4.0, which needs attribution; not used.",
  },
  { id: "avatar", name: "Avatar Press", aliases: ["Avatar", "Avatar Press"], logo: null, source: null, missingReason: NO_FREE },
  { id: "aftershock", name: "AfterShock Comics", aliases: ["AfterShock", "AfterShock Comics", "After Shock"], logo: null, source: null, missingReason: NO_FREE },
  { id: "mad-cave", name: "Mad Cave Studios", aliases: ["Mad Cave", "Mad Cave Studios"], logo: null, source: null, missingReason: NO_FREE },
  { id: "scout", name: "Scout Comics", aliases: ["Scout", "Scout Comics"], logo: null, source: null, missingReason: NO_FREE },
  {
    id: "vault",
    name: "Vault Comics",
    aliases: ["Vault", "Vault Comics"],
    logo: { file: "vault.svg", aspect: 2.126 },
    source: commons("Vault_Comics_logo.svg", "Single colour in the original (a cream fill attribute is overridden to black by its style); includes the small TM mark."),
    missingReason: null,
  },
  { id: "zenescope", name: "Zenescope Entertainment", aliases: ["Zenescope", "Zenescope Entertainment"], logo: null, source: null, missingReason: NO_FREE },
  { id: "humanoids", name: "Humanoids", aliases: ["Humanoids", "Humanoids Inc", "Les Humanoides Associes", "Humanoids Publishing"], logo: null, source: null, missingReason: NO_FREE },
  { id: "panini", name: "Panini Comics", aliases: ["Panini", "Panini Comics", "Panini Publishing", "Panini UK", "Panini Group"], logo: null, source: null, missingReason: NO_FREE },
  { id: "ablaze", name: "Ablaze", aliases: ["Ablaze", "Ablaze Publishing"], logo: null, source: null, missingReason: NO_FREE },
  { id: "source-point", name: "Source Point Press", aliases: ["Source Point Press", "Source Point"], logo: null, source: null, missingReason: NO_FREE },
  { id: "tokyopop", name: "TOKYOPOP", aliases: ["TOKYOPOP", "Tokyopop", "Tokyo Pop"], logo: null, source: null, missingReason: NO_FREE },
  {
    id: "yen-press",
    name: "Yen Press",
    aliases: ["Yen Press", "Yen On", "Yen Press LLC"],
    logo: { file: "yen-press.svg", aspect: 1.252 },
    source: commons("Yen_Press_wordmark.svg", "Serif 'Yen Press' wordmark, single dark colour in the original."),
    missingReason: null,
  },
  {
    id: "drawn-and-quarterly",
    name: "Drawn & Quarterly",
    aliases: ["Drawn & Quarterly", "Drawn and Quarterly", "Drawn Quarterly"],
    logo: null,
    source: null,
    missingReason: NO_FREE,
  },
];

/**
 * Publisher names found in the live library on 2026-12-15 (read-only query of the `comics` collection:
 * ComicVine, ComicInfo, Metron and GCD publisher fields). 63 comics in total; 62 have no publisher in any source.
 * The single comic with a publisher carries "IDW Publishing" (Metron) and "IDW" (GCD).
 */
export const LIBRARY_SNAPSHOT = {
  date: "2026-12-15",
  totalComics: 63,
  withoutPublisher: 62,
  names: [
    { raw: "IDW Publishing", count: 1 },
    { raw: "IDW", count: 1 },
  ],
};

/** Lower-case, accent-free, punctuation-free key with a trailing Comics/Inc./LLC-style suffix removed. */
const SUFFIXES = new Set(["comics", "comic", "inc", "llc", "ltd", "co", "corp", "corporation", "company", "publishing", "publications", "entertainment", "group"]);

export const normalisePublisherName = (raw: string): string => {
  const words = raw
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
  if (words[0] === "the") words.shift();
  while (words.length > 1 && SUFFIXES.has(words[words.length - 1])) words.pop();
  return words.join(" ");
};

const INDEX: Map<string, PublisherEntry> = new Map();
for (const entry of PUBLISHERS) {
  for (const label of [entry.name, entry.id.replace(/-/g, " "), ...entry.aliases]) {
    const key = normalisePublisherName(label);
    const existing = INDEX.get(key);
    if (existing && existing.id !== entry.id) throw new Error(`Publisher alias "${label}" is claimed by both ${existing.id} and ${entry.id}`);
    INDEX.set(key, entry);
  }
}

/** Resolve any free-form publisher name to its canonical entry, or null when unknown. */
export const resolvePublisher = (rawName: string | null | undefined): PublisherEntry | null => {
  if (!rawName) return null;
  const key = normalisePublisherName(rawName);
  return key ? (INDEX.get(key) ?? null) : null;
};
