/** Story-only helper: shared meta for the `Patterns/*` pages (Use when / Don't text; write `tags: ["patterns", "autodocs"]` literally in the story file, Storybook ignores a spread). */
import { usage } from "../DocsText";

export const patternMeta = (opts: Parameters<typeof usage>[0]) => ({
  parameters: { layout: "padded", docs: { description: { component: usage(opts) } } },
});
