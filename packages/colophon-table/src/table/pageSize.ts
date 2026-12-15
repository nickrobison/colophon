/** @packageDocumentation Page size constants and utilities. */

import type { Key } from "react";

/** Supported page sizes in ascending order. */
export const PAGE_SIZES = [8, 12, 20] as const;

export type PageSize = (typeof PAGE_SIZES)[number];

/** Human-readable labels for the supported page sizes. */
export const PAGE_SIZE_LABELS: Record<PageSize, string> = {
  8: "8 per page",
  12: "12 per page",
  20: "20 per page",
};

/** Default page size. */
export const DEFAULT_PAGE_SIZE: PageSize = 8;

/** Returns at least one page, including when there are no rows. */
export function getTotalPages(rowCount: number, pageSize: PageSize): number {
  return Math.max(1, Math.ceil(rowCount / pageSize));
}

/** Next page size in the 8 -> 12 -> 20 -> 8 cycle. */
const NEXT_PAGE_SIZE: Record<PageSize, PageSize> = { 8: 12, 12: 20, 20: 8 };

/** Get the next page size in the cycle. */
export function nextPageSize(current: PageSize): PageSize {
  return NEXT_PAGE_SIZE[current];
}

function isPageSize(value: number): value is PageSize {
  return (PAGE_SIZES as readonly number[]).includes(value);
}

/**
 * Resolves a React Aria selection key to a page size. Returns undefined for
 * null, non-string, or non-page-size keys so callers can ignore them.
 */
export function parsePageSizeKey(value: Key | null): PageSize | undefined {
  if (typeof value !== "string") {
    return undefined;
  }
  const numericValue = Number(value);
  return isPageSize(numericValue) ? numericValue : undefined;
}
