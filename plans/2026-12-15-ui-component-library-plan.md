# Plan: audited UI component library in Storybook

Note: the `Audit/*` Storybook pages and `Audit/Overview` described below have since been removed from Storybook (see git history). The catalogue and collector remain under `src/client/components/ui/library/audit/`.

Design doc (approved, committed): plans/2026-12-15-ui-component-library-design.md.
Only steps 1 and 2 are planned in detail. Steps 3 to 7 wait for your review.

## Step 1: make Storybook look like the app
- In .storybook/preview.ts, import src/app.css and the app fonts.
- Add a light/dark toolbar toggle that sets the `dark` class on the root.
- Add decorators for the providers components need: react-query and the router.
- Check that Storybook's Vite picks up @tailwindcss/vite; add it in viteFinal if not.
- Check: the two existing stories render with the app's slate look in both light and dark.

## Step 2: audit report, all marked proposed
- Grep all ~95 component files for recurring patterns, grouped by role: button, field, badge, panel, page header, section heading, alert, empty state, tabs/side nav, table, modal/popover, skeleton/spinner.
- Each role gets an "as found" story: static snippets of the real class strings, with file:line call sites and counts.
- A Foundations story lists the most common colours, spacing, radius, and type sizes, with outliers flagged for you.
- An Overview page lists every role, its status, its call-site count, and a one-line "when to use".
- Existing components (PopoverButton, DatePicker, ConnectionForm, AlertBanner, AlertCard, T2Table) get story-only wrappers, with no file moves.
- Form controls (Field, Input, TextArea, Select, Toggle) have nothing to extract, so each gets two from-scratch alternatives in the slate look.
- Everything lands under Proposed (story titles `Proposed/<Name>`). Nothing is imported by app code.
- Create components/ui/APPROVED.md with an empty table.
- Check: Storybook builds, the jest suite stays green, and no app files changed.

## Step 3: your review pass 1
- You approve, reject, or tweak each role, and pick one form-control alternative.
- I record decisions in APPROVED.md and trim the component list.

## Step 4 to 7, planned after your review
- Step 4 (done 2026-12-15 for the approved set): build the approved components with stories and play tests.
- Step 5 (done 2026-12-15 for the approved set): review pass 2; approved ones moved to Components (title `Components/<Name>`, tag `approved`).
- Step 6: write ui/README.md with the rules I follow: build only from Approved, propose missing roles story-first.
- Step 7: separate task, rebuild the Settings page visuals on the approved set.

## How I'll work
- Subagent-driven: one implementer per step, each with a spec and quality review.
- Commits on the current branch with explicit pathspecs, never your unrelated changes. No push without your say-so.
