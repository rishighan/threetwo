/**
 * @fileoverview Centralized type definitions for search functionality.
 * @module types/search.types
 */

import type {
  SearchQuery as AirDCPPSearchQuery,
  PriorityEnum,
} from "threetwo-ui-typings";

/**
 * Library search query structure.
 */
export type LibrarySearchQuery = {
  query: Record<string, any>;
  pagination: { size: number; from: number };
  type: string;
  trigger: string;
};

/**
 * AirDC++ search data configuration.
 */
export type AirDCPPSearchData = {
  query: Pick<AirDCPPSearchQuery, "pattern"> & Partial<Omit<AirDCPPSearchQuery, "pattern">>;
  hub_urls: string[] | undefined | null;
  priority: PriorityEnum;
};

/**
 * Props for SearchBar component.
 */
export type SearchBarProps = {
  data?: any;
  searchHandler?: (e: any) => void;
};

/**
 * Filter options for library.
 */
export type FilterOption = "all" | "missingFiles";

/**
 * Filter option configuration.
 */
export type FilterOptionConfig = {
  value: FilterOption;
  label: string;
};

/**
 * Props for GlobalSearchBar component.
 */
export type GlobalSearchBarProps = {
  data?: any;
};
