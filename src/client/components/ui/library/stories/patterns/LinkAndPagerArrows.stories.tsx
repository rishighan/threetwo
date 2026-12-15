import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { Icon } from "../../../primitives";
import { patternMeta } from "./patternMeta";

const meta: Meta = {
  title: "Patterns/Link and pager arrows",
  tags: ["patterns", "autodocs"],
  ...patternMeta({
    intro: "The two places the house icon style has an exception: the external-link arrow after a link's text, and the previous/next arrows on the table pager. Both are allow-listed in the icon guard test.",
    useWhen: [
      "A link that leaves the app or opens an external page: text, then `arrow-right-up-outline` with `Icon size=\"inline\"` (18px, baseline-aligned).",
      "Table paging: `arrow-left-linear` and `arrow-right-linear` in a joined pair of buttons, each with an `aria-label`.",
    ],
    dont: [
      "Don't use the duotone arrow for these; it reads as a filled triangle.",
      "Don't add a third non-duotone icon without an owner decision and a line in the guard test.",
      "Don't wrap the arrow in a sized span or use `size=\"sm\"` inside text; `inline` does the baseline alignment.",
      "Don't leave a pager button without an accessible name.",
    ],
  }),
};
export default meta;
type Story = StoryObj;

export const LinkArrow: Story = {
  name: "External link arrow",
  render: () => (
    <div className="space-y-2 text-sm text-slate-800 dark:text-slate-200">
      <p>
        is a part of{" "}
        <span className="underline">
          Fantastic Four
          <Icon icon="icon-[solar--arrow-right-up-outline]" size="inline" />
        </span>
      </p>
      <p className="text-lg">
        <span className="underline">
          A larger line of text
          <Icon icon="icon-[solar--arrow-right-up-outline]" size="inline" />
        </span>
      </p>
    </div>
  ),
};

export const PagerArrows: Story = {
  name: "Table pager arrows",
  render: () => (
    <div className="text-sm text-slate-800 dark:text-slate-200">
      <div className="mb-1">Page 2 of 14</div>
      <p className="text-xs text-slate-600 dark:text-slate-400">280 comics in all</p>
      <div className="mt-3 inline-flex flex-row">
        <button aria-label="Previous page" className="rounded-l border-r border-slate-600 bg-slate-300 px-2 py-1 dark:bg-slate-400">
          <Icon icon="icon-[solar--arrow-left-linear]" />
        </button>
        <button aria-label="Next page" className="rounded-r bg-slate-300 px-2 py-1 dark:bg-slate-400">
          <Icon icon="icon-[solar--arrow-right-linear]" />
        </button>
      </div>
    </div>
  ),
};
