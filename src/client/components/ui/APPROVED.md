# Approved UI components

This table is the source of truth for which UI library components are approved.
Claude builds forms, pages, modules and sections only from components listed here.
If a story's title or tag disagrees with this file, this file wins.

| Component | Role | Date approved | Notes |
| --- | --- | --- | --- |
| Button (+ IconButton) | button | 2026-12-15 | Primary green, secondary, danger, ghost; sm/md; icon; loading. `ui/primitives/Button.tsx` |
| Spinner (+ Skeleton) | skeleton-spinner | 2026-12-15 | Spinner has `role="status"`; Skeleton has no current uses, approved as proposed. `ui/primitives/Spinner.tsx` |
| PageHeader | page-header | 2026-12-15 | h1 with subtitle and actions. `ui/primitives/PageHeader.tsx` |
| SectionHeading | section-heading | 2026-12-15 | h2/h3 title or eyebrow, optional rule and actions. `ui/primitives/SectionHeading.tsx` |
| Field | form field | 2026-12-15 | Label, help, error, source badge slot (env-only badge showing the env var name via `envKey`; no badge for db/default); boxed style (flat/underline alternative rejected). `ui/forms/Field.tsx` |
| Input | form control | 2026-12-15 | Boxed. `ui/forms/Input.tsx` |
| TextArea | form control | 2026-12-15 | Boxed. `ui/forms/TextArea.tsx` |
| Select | form control | 2026-12-15 | Boxed, native select. `ui/forms/Select.tsx` |
| Toggle | form control | 2026-12-15 | `role="switch"` button, slate. `ui/forms/Toggle.tsx` |
| Badge | badge | 2026-12-15 | Rounded-md rectangle, used with a Solar glyph; tones neutral/info/success/warning/danger; soft/solid; optional count; icon-only needs `label`. Roomy default (18px glyph, `px-2 py-1`); `glyph="sm"` shrinks a dense glyph such as `#` to 14px; `size="sm"` is the compact form for dense table cells and field headers. Soft dark tones softened 2026-12-15; dark neutral is pale (`slate-400` + `slate-900` text) so it stays visible on slate-500 cards. Soft tones live in `foundations.statusSoft` (shared with Pill). Statuses use Pill. `ui/primitives/Badge.tsx` |
| Pill | pill | 2026-12-15 | Rounded-full status marker; leading dot or text only (no glyph); tones neutral/info/success/warning/danger; `pulse` for live states (motion-safe). `ui/primitives/Pill.tsx` |
| Icon | icon | 2026-12-15 | Solar bold-duotone is THE house style (`solar--*-bold-duotone`); sizes sm/md/lg = 16/20/24px, plus `inline` (18px, baseline-aligned) for glyphs inside a line of text such as the link arrow; decorative (`aria-hidden`) unless labelled; pass the FULL literal Iconify class so Tailwind sees it. Owner-approved exceptions (allow-listed in the guard test): the external-link arrow `solar--arrow-right-up-outline` and the table pager arrows `solar--arrow-left-linear` / `solar--arrow-right-linear`. `ui/primitives/Icon.tsx` |
| Foundations: typography | foundations | 2026-12-15 | Sizes xs/sm/lg/xl/2xl-3xl, weights medium/semibold/bold, `font-sans` and `font-hasklig`. Recipes in `ui/foundations.ts` (`type`) |
| Foundations: colours and themes | foundations | 2026-12-15 | Slate neutrals only; status red/amber/blue/green; `card-*` and `theme-*` tokens; source colours for source marks only; light/dark mapping table. Recipes in `ui/foundations.ts` (`text`, `surface`, `border`, `status` (banners), `statusSoft` (chips), `card`, `sourceMark`, `theme`) |

## Storybook convention

One convention, used everywhere: the sidebar order is `Design System` (Introduction, Foundations, Decisions), `Components/<Name>`
(approved, tag `approved`), `Patterns/*`, `Pages/*`, `Proposed/<Name>` (awaiting review, tag `proposed`), then `Audit/*`
(historical snapshot, tag `audit`). The order is set by `storySort` in `.storybook/preview.tsx`. Claude builds only from the
`Components/*` entries listed in the table above.

## How to approve

1. Review the component in Storybook under `Proposed/<Role>` (form controls were reviewed as `Proposed/Forms/*`).
   `Audit/Overview` lists every role with its call-site count.
2. Approve, reject or ask for a change. Only the owner approves; Claude adds a row here only on the owner's explicit word.
3. When a row is added, in the same commit: move the component file out of `library/proposed/` into its final folder
   (`ui/primitives`, `ui/forms`, …), change its story `title` from `Proposed/<Name>` to `Components/<Name>`, change
   its story `tags` from `proposed` to `approved`, add `autodocs` and a usage/"Don't" description, add the component to the
   `Components` list in `storySort`, and record the decision in `Design System/Decisions`.
4. A rejected component gets no row; its proposal is removed or reworked.
5. Components rebuilt in Step 4 stay proposed until review pass 2; the row records the reviewed version.
6. Import approved components only from `ui/primitives` and `ui/forms` (barrels); never from `library/`.
7. A test (`library/__smoke__/stories-titles.test.ts`) fails if a `Components/*` story is not tagged `approved` or a `Proposed/*` story is not tagged `proposed`.
