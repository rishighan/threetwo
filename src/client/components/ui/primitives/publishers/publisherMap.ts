/**
 * Publisher normalisation map: canonical id -> name, aliases, monochrome logo, provenance.
 *
 * Logos are standalone SVG files in `src/client/assets/publishers/<id>.svg` (single path, `fill="currentColor"`).
 * Most files were fetched as an SVG on 2026-12-15 (Wikimedia Commons unless the source says otherwise) and converted
 * mechanically: transforms baked in, hidden/background shapes dropped, remaining shapes merged into one path,
 * viewBox cropped to the artwork. Where the original has lettering in a second colour (Marvel, Image, Dark Horse,
 * Archie) the lettering is a hole in the single shape, so it shows the surface behind it (the mark is a transparent
 * silhouette; no background is ever drawn). Entries with `derivedFromRaster` come from a PNG/JPG/WebP logo that was
 * thresholded (luminance, or the alpha channel for transparent logos) and vectorised with potrace into one path.
 * Nothing is drawn or traced by hand, and nothing is
 * loaded from a remote URL at runtime. Licence strings are recorded exactly as the source states them; the app is
 * self-hosted and never published, so attribution-required and press-kit/site logos are accepted.
 * A publisher with `logo: null` renders as text ("No logo yet").
 *
 * Trademark: the names and marks belong to their owners. They are used here only to identify the publisher in a
 * personal library app, not to imply endorsement.
 */

export interface PublisherLogoFile {
  /** File name inside `src/client/assets/publishers/`. */
  file: string;
  /** viewBox width / height, so the logo can reserve its width before the SVG loads. */
  aspect: number;
  /**
   * Smallest size at which the mark is legible (checked on the real-size contact sheet). Below it `PublisherLogo`
   * renders the plain name instead of an illegible blob. Omitted when the mark reads fine at 16px (`sm`).
   */
  minSize?: "md" | "lg";
  /** Render at least this many px high: for a narrow mark whose lettering is unreadable at the normal sizes. */
  minHeight?: number;
}

export interface PublisherSource {
  url: string;
  licence: string;
  fetched: string;
  /** Anything the owner should know about the conversion or the mark. */
  note?: string;
  /** True when the SVG was vectorised mechanically from a raster logo (threshold, then potrace), not taken from a vector file. */
  derivedFromRaster?: boolean;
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
const PD = "Public domain (Wikimedia Commons licence tag; restriction: trademarked)";
const commons = (file: string, note?: string): PublisherSource => ({
  url: `https://commons.wikimedia.org/wiki/File:${file}`,
  licence: PD,
  fetched: FETCHED,
  note,
});
const commonsBy = (file: string, licence: string, note?: string): PublisherSource => ({
  url: `https://commons.wikimedia.org/wiki/File:${file}`,
  licence,
  fetched: FETCHED,
  note,
});
/** Raster logo (PNG/JPG/WebP) vectorised mechanically: flattened or alpha-masked, thresholded, traced with potrace into one path. */
const raster = (url: string, format: string, note: string): PublisherSource => ({
  url,
  licence: "unknown/raster-derived",
  fetched: FETCHED,
  note: `Source: ${format}. ${note}`,
  derivedFromRaster: true,
});
/** Reason for a publisher with no usable vector logo. `detail` says what was found instead. */
const NO_SVG = (detail: string) =>
  `No vector logo found. Searched Wikimedia Commons (search and Wikidata logo property), the English Wikipedia infobox, the publisher's website and the installed Iconify sets (simple-icons and others). ${detail}`;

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
    logo: { file: "image.svg", aspect: 0.459, minHeight: 32 },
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
  {
    id: "boom",
    name: "BOOM! Studios",
    aliases: ["BOOM! Studios", "Boom Studios", "Boom", "BOOM! Box"],
    logo: { file: "boom.svg", aspect: 2.135 },
    source: raster("https://commons.wikimedia.org/wiki/File:Updated_BOOM!_logo,_fair_use.jpg", "JPG 6750x3000 (Wikipedia fair-use logo)", "Black frame with BOOM! lettering knocked out, plus the STUDIOS line."),
    missingReason: null,
  },
  {
    id: "dynamite",
    name: "Dynamite Entertainment",
    aliases: ["Dynamite", "Dynamite Entertainment", "Dynamite Comics"],
    logo: { file: "dynamite.svg", aspect: 8.273 },
    source: raster("https://commons.wikimedia.org/wiki/File:Dynamite_Entertainment_logo,_colored_red.png", "PNG 350x49, red on transparent (alpha used as the mask)", "Italic DYNAMITE wordmark with registered mark. Low-resolution source, so edges are slightly soft."),
    missingReason: null,
  },
  {
    id: "valiant",
    name: "Valiant Entertainment",
    aliases: ["Valiant", "Valiant Entertainment", "Valiant Comics"],
    logo: { file: "valiant.svg", aspect: 3.755 },
    source: commonsBy("Valiant-logo.svg", "CC BY-SA 4.0 (author Bober2k)", "Original is red, grey and white. Kept: the V chevron halves and the VALIANT wordmark with the registered mark; the grey compass and white highlights are dropped. Derived work, share-alike applies if ever redistributed. A second Commons file (Valiant Comics logo (April 2012).svg, PD) embeds raster images and was not used."),
    missingReason: null,
  },
  {
    id: "archie",
    name: "Archie Comics",
    aliases: ["Archie", "Archie Comics", "Archie Comic Publications", "Archie Comic Publications Inc"],
    logo: { file: "archie.svg", aspect: 1.727 },
    source: commons("Archie_Comics_logo_1987.svg", "1987 logo: yellow gradient lettering with black outline over a black COMICS line. Flat silhouette: the outline is one shape and the gradient letter faces are holes in it; the result reads as Archie COMICS."),
    missingReason: null,
  },
  {
    id: "oni",
    name: "Oni Press",
    aliases: ["Oni Press", "Oni"],
    logo: { file: "oni.svg", aspect: 2.1 },
    source: raster("https://en.wikipedia.org/wiki/File:Oni_Press_logo_2025.webp", "WebP 432x231, light on black", "Light-on-dark in the original; the pill outline and ONI letters are the mark."),
    missingReason: null,
  },
  {
    id: "fantagraphics",
    name: "Fantagraphics",
    aliases: ["Fantagraphics", "Fantagraphics Books"],
    logo: { file: "fantagraphics.svg", aspect: 10.324 },
    source: {
      url: "https://www.fantagraphics.com/cdn/shop/t/15/assets/Fanta-logo-mobile.svg",
      licence: "No licence stated (publisher website asset; trademark of Fantagraphics Books)",
      fetched: FETCHED,
      note: "Compact torch mark with FANTAGRAPHICS wordmark from the publisher's own site (navy, coral and cream in the original). Flame and pen nib are holes in the shield.",
    },
    missingReason: null,
  },
  {
    id: "top-cow",
    name: "Top Cow",
    aliases: ["Top Cow", "Top Cow Productions", "Topcow"],
    logo: { file: "top-cow.svg", aspect: 1.864, minSize: "md" },
    source: raster("https://en.wikipedia.org/wiki/File:Top_Cow_Productions_logo.jpg", "JPG 188x171 (colour, low resolution)", "Colour logo flattened to a silhouette; the lettering reads at 96px high but is crowded at 24px."),
    missingReason: null,
  },
  {
    id: "vertigo",
    name: "Vertigo",
    aliases: ["Vertigo", "Vertigo Comics", "DC Vertigo"],
    logo: { file: "vertigo.svg", aspect: 3.408 },
    source: commons("DC_Vertigo_2024.svg", "2024 DC Vertigo mark (DC bullet and VERTIGO), one colour in the original. Replaces the earlier Vertigo-Comics-Logo.svg, which was illegible as a silhouette. Kept separate from DC."),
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
  {
    id: "kodansha",
    name: "Kodansha",
    aliases: ["Kodansha", "Kodansha Comics", "Kodansha USA", "Kodansha America"],
    logo: { file: "kodansha.svg", aspect: 3.87 },
    source: commons("K%C5%8Ddansha_logo.svg", "Grid mark and KODANSHA wordmark, one colour in the original."),
    missingReason: null,
  },
  {
    id: "seven-seas",
    name: "Seven Seas Entertainment",
    aliases: ["Seven Seas", "Seven Seas Entertainment"],
    logo: { file: "seven-seas.svg", aspect: 1, minSize: "md" },
    source: raster("https://sevenseasentertainment.com/wp-content/uploads/2017/04/cropped-SS-1-192x192.jpg", "JPG 192x192, the publisher's site icon", "Ship in a framed square; the 'Seven Seas' caption in the larger site logo was not used because that file is only 48x74. No wordmark."),
    missingReason: null,
  },
  {
    id: "titan",
    name: "Titan Comics",
    aliases: ["Titan", "Titan Comics", "Titan Books", "Titan Publishing"],
    logo: { file: "titan.svg", aspect: 5.273, minSize: "lg" },
    source: raster("https://en.wikipedia.org/wiki/File:Titan_Publishing_Group_logo.png", "PNG 717x139, black on transparent", "Titan Publishing Group (parent of Titan Comics) diamond mark with wordmark and tagline; the tagline is too small to read at 24px."),
    missingReason: null,
  },
  {
    id: "abrams-comicarts",
    name: "Abrams ComicArts",
    aliases: ["Abrams ComicArts", "Abrams Comic Arts", "Abrams", "Abrams Books"],
    logo: { file: "abrams-comicarts.svg", aspect: 0.982 },
    source: commons("Abrams_Logo.svg", "The Abrams (parent publisher) circular A mark, supplied by ABRAMS Books; ComicArts has no separate vector mark. The A is a hole in the disc. Commons also has Abrams.svg (CC BY 4.0, text-based), not used."),
    missingReason: null,
  },
  {
    id: "avatar",
    name: "Avatar Press",
    aliases: ["Avatar", "Avatar Press"],
    logo: null,
    source: null,
    missingReason: NO_SVG("No usable raster either: the publisher site (avatarpress.com) is behind a JavaScript bot challenge and its archived page carries no logo image; Commons and Wikipedia have no Avatar Press logo file (the Commons Avatar logo is Nickelodeon's)."),
  },
  {
    id: "aftershock",
    name: "AfterShock Comics",
    aliases: ["AfterShock", "AfterShock Comics", "After Shock"],
    logo: { file: "aftershock.svg", aspect: 1.011, minSize: "md" },
    source: raster("https://en.wikipedia.org/wiki/File:Aftershock_Comics_Logo.jpg", "JPG 225x225, red on white", "Shattered AFTERSHOCK lettering; the cracks are holes in the letters."),
    missingReason: null,
  },
  {
    id: "mad-cave",
    name: "Mad Cave Studios",
    aliases: ["Mad Cave", "Mad Cave Studios"],
    logo: { file: "mad-cave.svg", aspect: 0.551, minSize: "lg" },
    source: raster("https://en.wikipedia.org/wiki/File:Mad_Cave_Studios_Corporate_Logo.png", "PNG 252x395, white on black", "Light-on-dark in the original; the cat mark and MAD CAVE lettering are the shape."),
    missingReason: null,
  },
  {
    id: "scout",
    name: "Scout Comics",
    aliases: ["Scout", "Scout Comics"],
    logo: { file: "scout.svg", aspect: 2.548 },
    source: raster("https://cdn.shopify.com/s/files/1/0265/2585/9919/files/Scout_Logo_-_Black_Shadow.png", "JPG 4260x1980 (publisher site og:image, served as a .png URL), orange outline, white fill, black shadow", "Outline and shadow form the mark; the white letter faces are holes."),
    missingReason: null,
  },
  {
    id: "vault",
    name: "Vault Comics",
    aliases: ["Vault", "Vault Comics"],
    logo: { file: "vault.svg", aspect: 2.126 },
    source: commons("Vault_Comics_logo.svg", "Single colour in the original (a cream fill attribute is overridden to black by its style); includes the small TM mark."),
    missingReason: null,
  },
  {
    id: "zenescope",
    name: "Zenescope Entertainment",
    aliases: ["Zenescope", "Zenescope Entertainment"],
    logo: { file: "zenescope.svg", aspect: 2.821, minSize: "lg" },
    source: raster("https://en.wikipedia.org/wiki/File:Zenescope_logo_black.jpg", "JPG 512x194, black on white (with a soft drop shadow that is dropped)", "Dragon and zenescope wordmark with TM."),
    missingReason: null,
  },
  {
    id: "humanoids",
    name: "Humanoids",
    aliases: ["Humanoids", "Humanoids Inc", "Les Humanoides Associes", "Humanoids Publishing"],
    logo: { file: "humanoids.svg", aspect: 9.881 },
    source: raster("https://commons.wikimedia.org/wiki/File:Humanoids_logo.png", "PNG 1285x256, white on transparent (alpha used as the mask)", "HUMANOiDS wordmark; the yellow dot of the i is part of the silhouette."),
    missingReason: null,
  },
  {
    id: "panini",
    name: "Panini Comics",
    aliases: ["Panini", "Panini Comics", "Panini Publishing", "Panini UK", "Panini Group"],
    logo: { file: "panini.svg", aspect: 4.107 },
    source: raster("https://commons.wikimedia.org/wiki/File:Panini_Comics_-_logo_(Italy,_2001).svg", "PNG 2415x604 extracted from the file's embedded base64 image", "The Commons SVG only wraps a raster. Yellow plate becomes the surface; the outline and PANINI COMICS lettering are the mark (the red/black colour split is lost)."),
    missingReason: null,
  },
  {
    id: "ablaze",
    name: "Ablaze",
    aliases: ["Ablaze", "Ablaze Publishing"],
    logo: { file: "ablaze.svg", aspect: 5.842 },
    source: raster("https://web.archive.org/web/20250118060859im_/https://ablazecomics.myshopify.com/cdn/shop/files/ABLAZE_Logo.png", "PNG 600x164, red on transparent (alpha used as the mask), from the publisher's site via the Wayback Machine (the live domain did not respond)", "ABLAZE wordmark with TM."),
    missingReason: null,
  },
  {
    id: "source-point",
    name: "Source Point Press",
    aliases: ["Source Point Press", "Source Point"],
    logo: { file: "source-point.svg", aspect: 0.765, minSize: "lg" },
    source: raster("https://sourcepointpress.com/wp-content/uploads/2025/08/Source-Point-logo-transp.png", "PNG 600x786, transparent (alpha used as the mask), from the publisher's site header", "Arrow-and-SP mark with the SOURCE POINT PRESS line; the small line is hard to read at 24px."),
    missingReason: null,
  },
  {
    id: "tokyopop",
    name: "TOKYOPOP",
    aliases: ["TOKYOPOP", "Tokyopop", "Tokyo Pop"],
    logo: { file: "tokyopop.svg", aspect: 5.456 },
    source: raster("https://en.wikipedia.org/wiki/File:TOKYOPOP-logo.png", "PNG 451x82, black on transparent", "Mascot head and TOKYOPOP wordmark with registered mark."),
    missingReason: null,
  },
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
    logo: { file: "drawn-and-quarterly.svg", aspect: 0.926, minSize: "md" },
    source: raster("https://en.wikipedia.org/wiki/File:DQlogo_sm.jpg", "JPG 150x163, black on white", "Globe seal; the black disc with D&Q and the ring lettering knocked out."),
    missingReason: null,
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
