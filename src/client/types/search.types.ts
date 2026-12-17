/**
 * @fileoverview Centralized type definitions for search functionality.
 * @module types/search.types
 */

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
