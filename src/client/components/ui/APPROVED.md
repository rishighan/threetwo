# Approved UI components

This table is the source of truth for which UI library components are approved.
Claude builds forms, pages, modules and sections only from components listed here.
If a story's title or tag disagrees with this file, this file wins.

| Component | Role | Date approved | Notes |
| --- | --- | --- | --- |
| Button (+ IconButton) | button | 2026-12-15 | Primary green, secondary, danger, ghost; sm/md; `IconButton` `size` sm (20px glyph, 32px target, default) or md (24px glyph, 36px target; banner dismiss, 2026-12-16) with an optional `colorClassName` (e.g. `foundations.bannerDismiss.<tone>`); leading glyph 18px (sm) or 20px (md); loading. `ui/primitives/Button.tsx` |
| Spinner (+ Skeleton) | skeleton-spinner | 2026-12-15 | Spinner has `role="status"`; Skeleton has no current uses, approved as proposed. `ui/primitives/Spinner.tsx` |
| PageHeader | page-header | 2026-12-15 | h1 with subtitle and actions. `ui/primitives/PageHeader.tsx` |
| SectionHeading | section-heading | 2026-12-15 | h2/h3 title or eyebrow, optional rule and actions; `size="sm"` is the compact 16px (`text-base` semibold) heading used for the reconciler group headings (2026-12-16, owner: "add it to the scale"). `ui/primitives/SectionHeading.tsx` |
| OverlayHeader | overlay-header | 2026-12-16 | Owner "yes" to one header anatomy for drawers and modals. Optional eyebrow (text-xs uppercase muted), title `h2` text-xl semibold (SectionHeading), Close (IconButton, accessible name "Close") at the far right of the title row, optional status line (text-sm muted, polite live region by default; `statusColorClassName` swaps the colour), optional description. `titleId` / `eyebrowId` / `statusId` / `descriptionId` for the container's `aria-labelledby` / `aria-describedby`. `ui/primitives/OverlayHeader.tsx` |
| OverlayFooter | overlay-footer | 2026-12-16 | Owner "yes". Pinned (`sticky bottom-0`, outside the scrolling body); left slot for one tertiary ghost action ("Reset to saved"); right group: optional status, then actions in Save-then-Cancel order. The overlay container (drawer, modal) is NOT approved: only the header and footer. `ui/primitives/OverlayFooter.tsx` |
| Field | form field | 2026-12-15 | Label, help, error, source badge slot (env-only badge showing the env var name via `envKey`; no badge for db/default); boxed style (flat/underline alternative rejected). `ui/forms/Field.tsx` |
| Input | form control | 2026-12-15 | Boxed. `ui/forms/Input.tsx` |
| TextArea | form control | 2026-12-15 | Boxed. `ui/forms/TextArea.tsx` |
| Select | form control | 2026-12-15 | Boxed, native select. `ui/forms/Select.tsx` |
| Toggle | form control | 2026-12-15 | `role="switch"` button, slate. `ui/forms/Toggle.tsx` |
| Checkbox | form control | 2026-12-15 | Native checkbox, 16px, slate accent, visible label to its right (whole label clickable), slate focus ring, disabled dims. `ui/forms/Checkbox.tsx` |
| ChoiceChip | form control | 2026-12-15 | Rounded chip over a visually hidden radio or checkbox; selected fills slate, ring on keyboard focus, disabled dims. Radio chips live in a `fieldset` with a `legend` (may be `sr-only`). One size (text-sm); the compact `size="sm"` was removed 2026-12-16 (owner: "remove it"). `ui/forms/ChoiceChip.tsx` |
| MultiSelect | form control | 2026-12-15 | react-select styled with the same box, border and focus-ring tokens as Input (`boxIdle`/`boxFocused`); `multiSelectClassNames()` is the single styling source for every react-select (async, creatable, single). `ui/forms/MultiSelect.tsx` |
| DatePickerField | form control | 2026-12-15 | Text input (`yyyy-MM-dd`) plus a calendar button opening a day picker popover; Escape or an outside click closes, focus returns to the button. The calendar is `ui/forms/DayCalendar.tsx` (house tokens, no react-day-picker stylesheet), also used by the Dashboard pull list ("Week of"; the older `DatePickerDialog` / `ui/inputs/DatePicker.tsx` was removed 2026-12-16). `ui/forms/DatePickerField.tsx` |
| Badge | badge | 2026-12-15 | Rounded-md rectangle, used with a Solar glyph; tones neutral/info/success/warning/danger; soft/solid; optional count; icon-only needs `label`. Roomy default (18px glyph, `px-2 py-1`); `glyph="sm"` shrinks a dense glyph such as `#` to 14px; `size="sm"` is the compact form for dense table cells and field headers. Soft dark tones softened 2026-12-15; dark neutral is pale (`slate-400` + `slate-900` text) so it stays visible on slate-500 cards. Soft tones live in `foundations.statusSoft` (shared with Pill). Statuses use Pill. `ui/primitives/Badge.tsx` |
| Pill | pill | 2026-12-15 | Rounded-full status marker; leading dot or text only (no glyph); tones neutral/info/success/warning/danger; `pulse` for live states (motion-safe). `ui/primitives/Pill.tsx` |
| Icon | icon | 2026-12-15 | Solar bold-duotone is the house style (`solar--*-bold-duotone`) for glyphs EXCEPT arrows and chevrons, which are `-linear` ("arrows are linear", owner 2026-12-16: `alt-arrow-*`, `arrow-*`, `double-alt-arrow-*`, `round-alt-arrow-*`; name-pattern rule in the guard test, no per-glyph allow-list); sizes sm/md/lg = 16/20/24px, plus `inline` (18px, baseline-aligned) for glyphs inside a line of text such as the link arrow, and `xl` (40px, added 2026-12-16) for placeholder glyphs such as the Carda missing-file overlay; decorative (`aria-hidden`) unless labelled; pass the FULL literal Iconify class so Tailwind sees it. `ui/primitives/Icon.tsx` |
| PublisherLogo | publisher-logo | 2026-12-15 | Owner-requested ("publisher logos displayed where applicable"). Monochrome SVG drawn through a CSS mask in `currentColor`, so it follows the theme. Shown alone (never beside the name); text fallback only when there is no logo. Transparent silhouette, no plate or background; default `text-slate-900 dark:text-slate-100`, override per surface with `colorClassName` (`dark:text-white` on dark slate-500 cards; `className` is layout only). A mark with `minSize` renders as its name below that size. sm/md/lg = 20/24/28px high, width from the aspect, `max-w-28`. Name is the accessible name and `title`. Never hot-linked; source and licence live in the map. `ui/primitives/PublisherLogo.tsx`, map `ui/primitives/publishers/publisherMap.ts`; also exports `resolvePublisher` |
| Foundations: typography | foundations | 2026-12-15 | Sizes xs/sm/base (16px compact section / group heading, `sectionXs`, added 2026-12-16)/lg/xl/2xl-3xl, weights medium/semibold/bold, `font-sans` and `font-hasklig`; `stat` (`text-4xl` semibold tabular-nums, the big number in stat cards, added 2026-12-16). Recipes in `ui/foundations.ts` (`type`) |
| Foundations: colours and themes | foundations | 2026-12-15 | Slate neutrals only; status red/amber/blue/green; `card-*` and `theme-*` tokens; source colours for source marks only; light/dark mapping table. Recipes in `ui/foundations.ts` (`text`, `surface`, `border`, `status` (banners), `statusSoft` (chips), `card`, `sourceMark`, `theme`) Source glyphs: `sourceGlyph` (same keys as `sourceMark`), one Solar bold-duotone glyph per source beside the dot and the written name: ComicVine has no glyph (always its real logo, `ui/primitives/SourceMark`), Metron planet, GCD database, LoCG calendar-mark, ComicInfo code-file, Local File folder. Render with `Icon` `sm`/`inline` |
| Reconciler selected state and "Pick one" hint | pattern (reconciler) | 2026-12-16 | Owner: "approve both". Selected value cell: 2px slate edge (slate-700 / dark slate-300), faint slate tint, a check glyph at the end of the value and `aria-pressed="true"` (unpicked options are a quiet hairline box). An unresolved conflict row shows the quiet hint "Pick one" under the label ("Pick the best cover" for the Cover Image field). `OPTION_SELECTED` in `pages/ComicDetail/tabs/reconciler/reconciler.utils.tsx`, rows in `ReconcilerFieldRows.tsx` |

## Storybook convention

The sidebar order is `Design System` (Introduction, Foundations, Decisions), `Components/<Name>` (approved, tag `approved`),
`Patterns/*`, `Pages/*`, then `Proposed/<Role>` (awaiting review, tag `proposed`). The order is set by `storySort` in
`.storybook/preview.tsx`. Build only from the `Components/*` entries listed in the table above.

## How to approve

1. Review the component in Storybook under `Proposed/<Role>`.
2. Approve, reject or ask for a change. Only the owner approves; a row is added here only on the owner's explicit word.
3. Promotion, in one commit: move the component file out of `library/proposed/` into `ui/primitives` or `ui/forms`, retitle its
   story from `Proposed/<Role>` to `Components/<Name>`, retag it from `proposed` to `approved` (plus `autodocs`, with a usage and
   "Don't" description), add it to the `Components` list in `storySort`, add the row above, and add an entry to `Design System/Decisions`.
4. A rejected component gets no row; its proposal is removed or reworked.
5. Import approved components only from `ui/primitives` and `ui/forms` (barrels); never from `library/`.
6. A test (`library/__smoke__/stories-titles.test.ts`) fails if a `Components/*` story is not tagged `approved` or a `Proposed/*` story is not tagged `proposed`.
