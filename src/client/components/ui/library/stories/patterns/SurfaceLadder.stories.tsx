import type { Meta, StoryObj } from "@storybook/react";
import React from "react";
import { surface, tableHead } from "../../../foundations";
import { Input, Select } from "../../../forms";
import { patternMeta } from "./patternMeta";

const meta: Meta = {
  title: "Patterns/Surface ladder",
  tags: ["patterns", "autodocs"],
  ...patternMeta({
    intro: "The one ladder of backgrounds the whole app uses, from `foundations.surface`: page, band, chrome (navbar), control, table header, rows. Each is a visibly different step in light and dark. Switch the Storybook theme to see both.",
    useWhen: [
      "The navbar is `surface.chrome` with `surface.chromeBorder`: quiet, one step off the page.",
      "Form controls (search field, filter select) are the approved Input / Select (`surface.control`), so they read as inputs, not chrome.",
      "Every table header uses `tableHead.cell`: a faint tint off the rows, muted small caps, hairline below.",
    ],
    dont: [
      "Don't give a table header the darkest fill on the page; it must be quieter than the content and never darker than the navbar.",
      "Don't hand-pick another slate for chrome, controls or table headers.",
      "Don't fill rows or cards with a surface of their own; they sit on the page.",
    ],
  }),
};
export default meta;
type Story = StoryObj;

export const Ladder: Story = {
  name: "Ladder, in context",
  render: () => (
    <div className={`overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white ${surface.appPage}`}>
      <div className={`flex items-center gap-6 px-4 py-3 text-sm text-slate-600 dark:text-white ${surface.chrome} ${surface.chromeBorder}`}>
        <span>Navbar (chrome)</span><span>Library</span><span>Volumes</span>
      </div>
      <div className={`px-4 py-3 ${surface.band}`}>
        <div className="text-xl font-bold">Page band</div>
        <div className="text-sm text-slate-500 dark:text-white">Browse your comic book collection.</div>
      </div>
      <div className="space-y-4 p-4">
        <div className="flex max-w-xl gap-3">
          <Input aria-label="Search" placeholder="Control: search field" />
          <div className="w-40"><Select aria-label="Filter"><option>All Comics</option></Select></div>
        </div>
        <table className="w-full table-auto text-sm">
          <thead>
            <tr>
              <th className={`px-3 py-2 text-left ${tableHead.cell}`}>Table header</th>
              <th className={`px-3 py-2 text-left ${tableHead.cell}`}>Date</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-200 dark:border-slate-700"><td className="px-3 py-2">Row on the page</td><td className="px-3 py-2">16 December</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  ),
};
