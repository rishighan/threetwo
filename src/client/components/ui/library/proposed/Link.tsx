/**
 * PROPOSED (not approved). Canonical text link for the "link" role.
 *
 * Evidence: plain `underline` (ConnectionForm), `underline underline-offset-2 hover:opacity-70` (RealTimeImportStats),
 * nav links `text-gray-500 transition hover:text-gray-500/75 dark:text-white` (Navbar2, counted under tabs-nav).
 * Pass `as={RouterLink}` style composition later; for now this styles an <a>.
 */
import React, { AnchorHTMLAttributes } from "react";
import { cx } from "../../primitives/cx";

export const linkClass =
  "text-slate-700 underline underline-offset-2 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 dark:text-slate-200 dark:hover:text-white";

export const Link = ({ className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) => <a className={cx(linkClass, className)} {...rest} />;
