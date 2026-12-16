/**
 * APPROVED 2026-12-16 (see ui/APPROVED.md; owner: "tabs on ComicDetail, make them match the storybook standard", the standard
 * being the `Proposed/TabsNav` Tabs). Canonical Tabs for the "tabs-nav" role.
 *
 * Evidence: TabControls (underline tabs inside <nav>, `border-b` active marker, but used <a> without href and marked every tab
 * aria-current), DownloadsPanel pill tabs (`px-4 py-1 rounded-full text-sm font-medium`).
 *
 * WAI-ARIA tabs: `role="tablist"` (named by `label`), `role="tab"` buttons with `aria-selected` and `aria-controls`, a roving
 * tabindex (only the selected tab is in the Tab order), Left / Right (wrapping), Home and End. `activation="auto"` (default)
 * selects the tab focus moves to; `"manual"` only moves focus and Enter / Space (a click) selects it, for tabs whose panels load
 * work when shown. Each panel is a `TabPanel` (`role="tabpanel"`, `aria-labelledby` its tab, focusable).
 * The vertical Settings-style `SideNav` from the same proposal is NOT approved: it stays in `library/proposed/SideNav.tsx`.
 */
import React, { KeyboardEvent, ReactNode, useId, useRef } from "react";
import { cx } from "./cx";

export interface TabItem {
  id: string;
  label: ReactNode;
  /** Optional count shown as a small chip after the label. */
  count?: number;
  /** Optional leading glyph: full literal Iconify class (Solar bold-duotone), 20px, decorative. */
  icon?: string;
  /** Optional test id on the tab button. */
  testId?: string;
}

export interface TabsProps {
  tabs: TabItem[];
  active: string;
  onChange: (id: string) => void;
  /** Accessible name of the tab list. */
  label: string;
  /** id prefix: tab X is `${prefix}-tab-X` and its panel must be `${prefix}-X` (use `TabPanel` with the same prefix). */
  panelIdPrefix?: string;
  /** auto (default): arrow keys select. manual: arrow keys move focus, Enter / Space selects. */
  activation?: "auto" | "manual";
}

export const tabId = (prefix: string, id: string) => `${prefix}-tab-${id}`;
export const tabPanelId = (prefix: string, id: string) => `${prefix}-${id}`;

/** WAI-ARIA tabs: roving tabindex, Left/Right/Home/End move focus (and select, unless `activation="manual"`). */
export const Tabs = ({ tabs, active, onChange, label, panelIdPrefix, activation = "auto" }: TabsProps) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const autoId = useId();
  const prefix = panelIdPrefix ?? autoId;
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = tabs.length - 1;
    const next =
      e.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : e.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    refs.current[next]?.focus();
    if (activation === "auto") onChange(tabs[next].id);
  };
  return (
    <div role="tablist" aria-label={label} className="flex gap-6 border-b border-slate-200 dark:border-slate-700">
      {tabs.map((tab, i) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={tabId(prefix, tab.id)}
            aria-selected={selected}
            aria-controls={tabPanelId(prefix, tab.id)}
            tabIndex={selected ? 0 : -1}
            data-testid={tab.testId}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cx(
              "-mb-px inline-flex items-center gap-2 border-b-2 px-1 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400",
              selected
                ? "border-slate-800 text-slate-900 dark:border-slate-200 dark:text-white"
                : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
            {tab.icon && <i aria-hidden="true" className={cx(tab.icon, "h-5 w-5 shrink-0")} />}
            {tab.label}
            {tab.count !== undefined && (
              <span className="rounded-md bg-slate-100 px-1.5 text-xs text-slate-700 dark:bg-slate-700 dark:text-slate-200">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export interface TabPanelProps {
  /** The tab id this panel belongs to. */
  id: string;
  /** The same prefix as the `Tabs`' `panelIdPrefix`. */
  panelIdPrefix: string;
  /** Whether this panel's tab is selected; an unselected panel is `hidden` (render its content lazily if you like). */
  selected: boolean;
  className?: string;
  children?: ReactNode;
}

/** The panel of one tab: `role="tabpanel"`, labelled by its tab, focusable (tabIndex 0) so keyboard users reach its content. */
export const TabPanel = ({ id, panelIdPrefix, selected, className, children }: TabPanelProps) => (
  <div
    role="tabpanel"
    id={tabPanelId(panelIdPrefix, id)}
    aria-labelledby={tabId(panelIdPrefix, id)}
    hidden={!selected}
    tabIndex={selected ? 0 : -1}
    className={cx("focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400", className)}
  >
    {children}
  </div>
);
