/**
 * PROPOSED (not approved). Canonical Table styling for the "table" role.
 *
 * Evidence: T2Table header cells `px-3 py-2 text-[11px] font-semibold tracking-wide uppercase text-left
 * text-gray-500 dark:text-slate-400`, rows `border-b border-gray-200 dark:border-slate-700 hover:bg-slate-100/30`,
 * cells `px-3 py-2 align-top`. Proposal: same, slate only, text-xs instead of the arbitrary text-[11px].
 * T2Table keeps its pagination and sticky header; this is the plain table for everything else.
 */
import React, { ReactNode } from "react";
import { cx } from "../../primitives/cx";

export interface Column<T> {
  key: string;
  header: ReactNode;
  render: (row: T) => ReactNode;
  align?: "left" | "right";
}

export interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  /** Visible or screen-reader caption describing the table. */
  caption: ReactNode;
  captionHidden?: boolean;
  /** Shown in a single full-width row when `rows` is empty. */
  empty?: ReactNode;
}

export const Table = <T,>({ columns, rows, getRowKey, caption, captionHidden = false, empty }: TableProps<T>) => (
  <table className="w-full table-auto text-sm text-slate-900 dark:text-slate-100">
    <caption className={cx("mb-2 text-left text-sm text-slate-500 dark:text-slate-400", captionHidden && "sr-only")}>{caption}</caption>
    <thead>
      <tr>
        {columns.map((c) => (
          <th
            key={c.key}
            scope="col"
            className={cx(
              "border-b-2 border-slate-200 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-600 dark:text-slate-400",
              c.align === "right" ? "text-right" : "text-left",
            )}
          >
            {c.header}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.length === 0 && empty ? (
        <tr>
          <td colSpan={columns.length} className="px-3 py-6 text-center text-slate-500 dark:text-slate-400">
            {empty}
          </td>
        </tr>
      ) : (
        rows.map((row) => (
          <tr key={getRowKey(row)} className="border-b border-slate-200 transition-colors hover:bg-slate-100/50 dark:border-slate-700 dark:hover:bg-slate-700/20">
            {columns.map((c) => (
              <td key={c.key} className={cx("px-3 py-2 align-top", c.align === "right" && "text-right")}>
                {c.render(row)}
              </td>
            ))}
          </tr>
        ))
      )}
    </tbody>
  </table>
);
