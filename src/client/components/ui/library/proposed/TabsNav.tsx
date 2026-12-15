/**
 * PROPOSED (not approved). Canonical Tabs and SideNav for the "tabs-nav" role.
 *
 * Evidence: TabControls (underline tabs inside <nav>, `border-b` active marker, but uses <a> without href and
 * marks every tab aria-current), DownloadsPanel pill tabs (`px-4 py-1 rounded-full text-sm font-medium`),
 * Settings side nav (`w-full rounded-md px-1 py-1 text-left hover:bg-white/50 dark:hover:bg-slate-700`).
 */
import React, { KeyboardEvent, ReactNode, useId, useRef } from "react";
import { cx } from "../../primitives/cx";

export interface TabItem {
  id: string;
  label: ReactNode;
  /** Optional count shown as a small badge. */
  count?: number;
}

export interface TabsProps {
  tabs: TabItem[];
  active: string;
  onChange: (id: string) => void;
  /** Accessible name of the tab list. */
  label: string;
  /** id prefix for aria-controls; the panel for tab X must have id `${panelIdPrefix}-${X}`. */
  panelIdPrefix?: string;
}

/** WAI-ARIA tabs: roving tabindex, Left/Right/Home/End move focus and select. */
export const Tabs = ({ tabs, active, onChange, label, panelIdPrefix }: TabsProps) => {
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
    onChange(tabs[next].id);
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
            id={`${prefix}-tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`${prefix}-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cx(
              "-mb-px inline-flex items-center gap-2 border-b-2 px-1 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400",
              selected
                ? "border-slate-800 text-slate-900 dark:border-slate-200 dark:text-white"
                : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200",
            )}
          >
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

export interface SideNavItem {
  id: string;
  label: ReactNode;
  children?: SideNavItem[];
}

export interface SideNavProps {
  items: SideNavItem[];
  active: string;
  onSelect: (id: string) => void;
  label: string;
}

const SideNavList = ({ items, active, onSelect, depth }: Omit<SideNavProps, "label"> & { depth: number }) => (
  <ul className={cx("space-y-0.5", depth > 0 && "mt-0.5 pl-3")}>
    {items.map((item) => {
      const current = item.id === active;
      return (
        <li key={item.id}>
          <button
            type="button"
            aria-current={current ? "page" : undefined}
            onClick={() => onSelect(item.id)}
            className={cx(
              "w-full rounded-md px-2 py-1.5 text-left text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400",
              current
                ? "bg-slate-200 font-medium text-slate-900 dark:bg-slate-700 dark:text-white"
                : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
            )}
          >
            {item.label}
          </button>
          {item.children && <SideNavList items={item.children} active={active} onSelect={onSelect} depth={depth + 1} />}
        </li>
      );
    })}
  </ul>
);

/** Vertical section navigation (Settings-style). Uses aria-current, not tab semantics. */
export const SideNav = ({ items, active, onSelect, label }: SideNavProps) => (
  <nav aria-label={label} className="w-56">
    <SideNavList items={items} active={active} onSelect={onSelect} depth={0} />
  </nav>
);
