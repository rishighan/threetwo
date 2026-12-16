import type { Meta, StoryObj } from "@storybook/react";
import React, { useState } from "react";
import { expect, userEvent, within } from "@storybook/test";
import { TabPanel, Tabs, type TabsProps } from "../../../primitives";
import { approvedMeta, usage } from "../DocsText";

const meta: Meta<typeof Tabs> = {
  title: "Components/TabsNav",
  component: Tabs,
  tags: ["approved", "autodocs"],
  ...approvedMeta(
    usage({
      intro:
        "Horizontal underline tabs (`Tabs` + `TabPanel`) that switch views within a page. WAI-ARIA tabs: `role=\"tablist\"` named by `label`, `role=\"tab\"` buttons with `aria-selected` and `aria-controls`, a roving tabindex, Left / Right (wrapping), Home and End. `activation=\"auto\"` (default) selects as focus moves; `\"manual\"` moves focus only and Enter / Space selects, for panels that load work when shown (ComicDetail). Each tab may carry a 20px Solar glyph (`icon`) and a `count` chip. The selected tab has a 2px slate underline and the strongest text.",
      useWhen: [
        "Switching between sibling views of one object on one page (ComicDetail: Metadata, Archive Operations, DC++ Search, Torrent Search, Downloads).",
        "`TabPanel` for every tab, with the same `panelIdPrefix`; render an unselected panel's content lazily if it is costly.",
        "`activation=\"manual\"` when showing a panel starts a search or a request.",
      ],
      dont: [
        "Don't use tabs for navigation between pages or Settings sections (that is a side nav, still proposed).",
        "Don't hand-roll an underline tab bar or use links without `href` as tabs.",
        "Don't put actions (buttons that do something) in the tab list.",
        "Don't show the selected state by colour alone: the underline and `aria-selected` carry it.",
      ],
    }),
  ),
};
export default meta;
type Story = StoryObj<typeof Tabs>;

const tabs = [
  { id: "metadata", label: "Metadata", icon: "icon-[solar--book-2-bold-duotone]" },
  { id: "archive", label: "Archive Operations", icon: "icon-[solar--winrar-bold-duotone]" },
  { id: "downloads", label: "Downloads", icon: "icon-[solar--download-bold-duotone]", count: 3 },
];

const Demo = ({ activation }: Pick<TabsProps, "activation">) => {
  const [active, setActive] = useState("metadata");
  const prefix = `demo-${activation ?? "auto"}`;
  return (
    <div>
      <Tabs tabs={tabs} active={active} onChange={setActive} label="Comic sections" panelIdPrefix={prefix} activation={activation} />
      {tabs.map((t) => (
        <TabPanel key={t.id} id={t.id} panelIdPrefix={prefix} selected={t.id === active} className="p-3 text-sm">
          Panel: {t.label}
        </TabPanel>
      ))}
    </div>
  );
};

export const Default: Story = { render: () => <Demo /> };

export const ManualActivation: Story = { name: "Manual activation (ComicDetail)", render: () => <Demo activation="manual" /> };

export const KeyboardSelects: Story = {
  name: "Interaction: arrow keys move and select",
  render: () => <Demo />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await userEvent.click(c.getByRole("tab", { name: /Metadata/ }));
    await userEvent.keyboard("{ArrowRight}");
    await expect(c.getByRole("tab", { name: /Archive Operations/ })).toHaveAttribute("aria-selected", "true");
    await userEvent.keyboard("{End}");
    await expect(c.getByRole("tab", { name: /Downloads/ })).toHaveFocus();
    await expect(c.getByRole("tabpanel")).toHaveTextContent("Panel: Downloads");
  },
};
