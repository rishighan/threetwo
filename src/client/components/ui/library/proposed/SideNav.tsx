/**
 * PROPOSED (not approved). Vertical section navigation (Settings-style) for the "tabs-nav" role.
 *
 * Split out of the proposed TabsNav on 2026-12-16 when its horizontal Tabs were approved (`ui/primitives/TabsNav.tsx`);
 * SideNav itself is still awaiting review.
 * Evidence: Settings side nav (`w-full rounded-md px-1 py-1 text-left hover:bg-white/50 dark:hover:bg-slate-700`).
 */
import React, { ReactNode } from "react";
import { cx } from "../../primitives/cx";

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
