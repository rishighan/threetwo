# ThreeTwo! UI component library (Storybook-audited) — design

Note: the `Audit/*` Storybook pages and `Audit/Overview` described below have since been removed from Storybook (see git history). The catalogue and collector remain under `src/client/components/ui/library/audit/`.

Status: APPROVED by owner 2026-12-15. Steps 1-5 are built for the approved set (see call 6).

## Intent and the why

The Settings page (built by an agent from raw Tailwind `gray/amber/red` utilities) does not look like the rest of
the app. The app has no shared primitives: ~95 component files each restyle buttons, inputs, badges and panels
with ad-hoc classes (slate ≈ 690 uses, gray ≈ 220, 33 distinct class strings across 46 button sites, `<input>` styled on 21 of 27
elements but in 34 different ways, a handful of `card-*` colour tokens, and `theme.light/dark.{bg,accent,heading}` + source-brand
colours in `tailwind.config.ts`).

Goal: extract the app's real visual conventions into a small, **owner-audited** component library that lives in the
bundled Storybook. The owner reviews every component before it counts. After that, Claude builds forms, pages,
modules and sections **only** from the approved set, so new screens look native and the Settings page can be
rebuilt on it.

## Goals

- A Storybook that renders components exactly as the app does (Tailwind stylesheet, fonts, light/dark, providers).
- An **audit** of what the app does today, grouped by role, shown as "as found" stories next to one proposed
  canonical version per role.
- An explicit **approval gate** the owner controls: components are `proposed` until the owner approves them.
- A usage guide Claude follows: build from `approved` components; if a needed role is missing, propose a new
  component (story first) rather than inventing classes.
- First consumer: rebuild the Settings page's visuals on the approved set (separate task after approval).

## Non-goals

- No new design system dependency (no shadcn/Radix/Flowbite). Extract from the app, don't adopt a kit.
- No redesign of existing pages in this work, and no mass migration of old pages to the new components.
- No new colour palette: use existing tokens (`theme.*`, `card-*`, source colours) + slate; any new token is a
  proposal the owner approves.
- No visual-regression/CI infra in this slice.

## Anti-goals (failure even if it "works")

- Components the owner has not seen being used by Claude.
- A second parallel style language (e.g. gray alongside slate).
- Over-abstracted primitives nobody asked for (props sprawl); each component earns its place from ≥2 real call sites
  in the audit, or from an explicit owner request.
- Storybook that looks different from the app (missing fonts/stylesheet/dark mode).

## Constraints

- Repo `~/Projects/threetwo`; Storybook 8.6 + react-vite (`.storybook/main.ts`, `preview.ts`), React 19,
  Tailwind 4 (config in `tailwind.config.ts`, `darkMode: "class"`), Iconify Tailwind icon classes in use.
- Existing app must keep working untouched (this slice only adds files under `src/client/components/ui/…`,
  `.storybook/`, and docs).
- Tests: story-level `play`/interaction tests for stateful components; existing jest suite stays green.

## Approaches considered

- **A. Audit first, then primitives — CHOSEN by owner.** Extract recurring patterns by role, show "as found" vs
  proposed, owner approves, build only from approved. Most up-front review, but no surprises.
- B. Lift from 2–3 reference screens — fast, but inherits inconsistencies and misses roles those screens lack
  (forms).
- C. Adopt a kit themed to slate — complete and accessible, but adds dependencies and is not extracted from the
  app.

## Decisions (owner-decided vs. Claude's calls)

Owner decided: approach A; the owner audits and approves components before Claude uses them.

Claude's calls (override by commenting):
1. **Gate mechanism:** every story is tagged `proposed` or `approved` via Storybook `tags`; sidebar groups are
   `Proposed/*` and `Components/*` (originally `Library/Proposed/*` and `Library/Approved/*`; renamed 2026-12-15) (a component is *moved*, not copied, on approval). A
   `Audit/Overview` MDX page lists every component, its status, call-site count and a one-line "when to use".
   Approval is recorded by the owner (or by Claude on the owner's explicit word) in a committed
   `components/ui/APPROVED.md` table (name, date, notes) — that file is the source of truth Claude reads.
2. **Location:** library code in `src/client/components/ui/{primitives,forms,layout,feedback,data-display}/`
   (existing `ui/` folders kept; new primitives go in `primitives/` and `forms/`), one folder per component with
   `Component.tsx` + `Component.stories.tsx`.
3. **Token base:** slate-first, using existing `theme.light/dark` and `card-*`; no `gray-*` in library components.
   Spacing/radius/type scale are documented on a `Design System/Foundations` page extracted from the audit (most common
   values win; outliers listed for the owner to rule on).
4. **Storybook fixes first:** import the app stylesheet + fonts in `preview.ts`, add a light/dark toolbar toggle
   (`class` strategy), wrap stories in the providers the components need (react-query, router) via decorators.
5. **Initial component roles** (proposed from the audit; owner trims): Button (primary/secondary/danger/ghost,
   sizes, icon, loading), IconButton, Input/TextArea/Select/Toggle (+ `Field` wrapper: label, help, error,
   source badge slot), Badge/Pill, Panel/Card (+ header/footer), PageHeader, SectionHeading, Alert (reuse/fold in
   existing `AlertBanner`/`AlertCard`), EmptyState, Tabs/SideNav, Table (fold in `T2Table`), Modal/Popover
   (fold in `PopoverButton`), Skeleton/Spinner. Existing components that already fit are re-presented (moved into
   the gate) rather than rewritten.
6. **Sequence:** (1) Storybook fidelity fixes; (2) audit report (Overview + Foundations + per-role "as found"
   stories, all `proposed`); (3) **owner review pass #1** — approve/reject/tweak per role; (4) build the approved
   canonical components with stories + interaction tests; (5) owner review pass #2 on built versions;
   (6) write `ui/README.md` usage rules for Claude; (7) *separate task:* rebuild Settings visuals on the library.
   **Status 2026-12-15:** steps 4 and 5 are done for the approved set (Button, Spinner/Skeleton, PageHeader, SectionHeading,
   boxed form controls, Foundations typography and colours/themes); the other roles stay proposed.

## Left to the builder

Exact prop APIs, class strings, the number of "as found" variants shown per role, Storybook decorator wiring,
and file/story naming inside the structure above.

## Open for the owner

Nothing blocking. Ruling requested on review of this doc: confirm the gate mechanism (call 1) and the initial
role list (call 5).

## Builder-check resolutions (Claude's calls unless marked)

7. **Audit evidence:** a grep-driven catalogue over all ~95 component files, shown as *static snippets of the real class
   strings* with `file:line` call sites and counts (not live renders, not screenshots). Live renders only where the
   original component is self-contained. Snippets can drift; the Overview page records the commit they were taken at.
8. **Approval mechanics:** a component's file path + story `title` (`Proposed/…` → `Components/…`) and its
   `tags` change together; if they disagree with `APPROVED.md`, `APPROVED.md` wins. Proposed components are never
   imported by app code. Components built in step 4 stay `proposed` until review pass #2 approves them.
9. **Existing components:** "re-presented" means story-only wrappers; no file moves, no import changes. Existing folders
   (`inputs`, `draggable`, …) stay; new folders are additive. `PopoverButton`, `DatePicker`, `ConnectionForm` get
   stories where they stand.
10. **Dark mode:** the app uses `dark:` slate variants (51 files; e.g. `dark:bg-slate-400`, `dark:text-slate-900`) with
   `class` strategy via `useDarkMode`; `theme.light/dark.*` tokens are barely used (9 refs). Library components use
   `dark:` slate variants and may use `theme.*` for page-level backgrounds. Storybook toolbar toggles the `dark` class.
11. **Tailwind in Storybook:** the app entry is `src/app.css` (`@import "tailwindcss"; @config "../tailwind.config.ts";`)
   with `@tailwindcss/vite` in `vite.config.js`. Step 1 imports `src/app.css` (and the app fonts) in `.storybook/preview.ts`
   and confirms Storybook's Vite picks up the plugin (add it to `viteFinal` if not).
12. **Plan scope:** the implementation plan details steps 1–2 only; steps 3–7 are gated outlines, planned after review pass #1.
13. **Interaction tests:** `play` functions are exercised in the Storybook UI; no Storybook test-runner dependency in
   this slice. Logic helpers get jest tests as today.
14. **Forms primitives have no "as found" source** (the app's inputs are styled inconsistently (21 of 27 `<input>`s, 34 distinct class strings)): Field/Input/TextArea/Select/Toggle
   are designed from scratch in the app's slate language and presented as 2 alternatives for the owner to pick (owner chose A, boxed; B rejected) —
   an explicit exemption from the "≥2 call sites" rule. *(Owner confirmed 2026-12-15.)*
