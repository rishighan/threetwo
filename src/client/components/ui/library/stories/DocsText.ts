/**
 * Story-only helper: builds the markdown shown as a component's description on its autodocs page
 * (`parameters.docs.description.component`). Every approved component page uses it so the layout is the same:
 * what it is, "Use when", "Don't", then optional notes. Not part of the library.
 */
const list = (items: string[]) => items.map((i) => `- ${i}`).join("\n");

export const usage = (opts: { intro: string; useWhen: string[]; dont: string[]; notes?: string; decisions?: string }) =>
  [
    opts.intro,
    "### Use when",
    list(opts.useWhen),
    "### Don't",
    list(opts.dont),
    opts.notes ? `### Notes\n${opts.notes}` : "",
    "Source of truth: `src/client/components/ui/APPROVED.md`. The decisions behind this component are in **Design System / Decisions**.",
  ]
    .filter(Boolean)
    .join("\n\n");

/**
 * Meta fragment shared by the approved component pages. `tags` must be written literally in each story file
 * (Storybook indexes tags statically and ignores a spread), so only parameters live here.
 */
export const approvedMeta = (description: string) => ({
  parameters: { layout: "padded", docs: { description: { component: description } } },
});
