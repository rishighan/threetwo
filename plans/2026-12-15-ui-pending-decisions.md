# Pending UI decisions

Not decided. Do not build on a guess; ask.

| # | Question | Current state |
| --- | --- | --- |
| 1 | ~~`xl` icon size (40px / 64px)~~ | Resolved 2026-12-16: `xl` = 40px added to Icon; used for the Carda missing-file overlay. |
| 2 | Logo source chips (publisher / metadata source logos) | Not approved; SVG, monochrome preferred. |
| 3 | ~~`<span className="tag">` chips (about 25 left)~~ | Resolved 2026-12-16 (owner: "convert"): label/value pairs use `foundations.labelValue`, chips are Badge, ids are plain text; guarded by `no-tag-spans.test.ts`. |
| 4 | ~~ComicVine glyph: `library`~~ | Resolved 2026-12-16 (owner: "use real logo then"): ComicVine is shown by its real logo (`SourceMark`, now in `ui/primitives`); `library` removed from `sourceGlyph`. |
| 5 | Force Re-Import colour | Danger red now; alternative is `secondary`. |
| 6 | ~~Alert dismiss button contrast~~ | Resolved 2026-12-16 (owner: "i hate it, and it needs to be bigger"): `IconButton` md (36px target), banner-tone text colour, focus ring. |
| 7 | ~~Search box size~~ | Resolved 2026-12-15: all search boxes use the Input default `text-sm` (matches Button md height); see Decisions. |
| 8 | ~~Page header: band vs bandless~~ | Resolved 2026-12-16 (owner: "keep the bands, sliding panels will be consistent throughout"): the six page header bands stay as they are; PageHeader stays bandless; sliding panels all use OverlayHeader. |
| 9 | ~~StatsCard value size and weight~~ | Resolved 2026-12-16 (owner: "add it to scale"): `type.stat` = `text-4xl` semibold tabular-nums. |
| 10 | ~~Secret display (set/not set plus a lock vs dots)~~ | Resolved 2026-12-16 (owner: "set/not set and a lock"): `SecretField` shows Set / Not set with a lock glyph; input only on Change or when Not set. |
| 11 | ~~Alert component for status banners~~ | Resolved 2026-12-16 (owner: "approve alert"): `Alert` approved in `ui/primitives`; banners converted. |
