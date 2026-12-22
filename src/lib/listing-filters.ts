import type { ListingCondition } from "@/types";

/**
 * The Browse Listings URL contract (docs/05 §5, Challenge 2).
 *
 * Every filter lives in the query string and nowhere else. These functions
 * are the only place that translates between the URL and the API query, so
 * the page, the filter controls and the pagination links cannot disagree —
 * and so the whole contract is unit-testable without a browser.
 *
 * Nothing here filters data. Parsing produces an API query; the server does
 * the filtering with MongoDB operators. The client never receives an
 * unfiltered dataset to narrow down.
 */

export const CONDITIONS: ListingCondition[] = [
  "new",
  "like-new",
  "used",
  "refurbished",
];

export const CONDITION_LABELS: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "popular", label: "Most popular" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortValue = "newest";
export const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 48;

/** Pins Browse to one category page: fixed category, its own base URL. */
export interface ListingScope {
  basePath: string;
  categoryId: string;
}

export interface ListingFilters {
  scope?: ListingScope;
  search: string;
  category: string;
  minPrice: number | null;
  maxPrice: number | null;
  condition: ListingCondition[];
  location: string;
  /** Set by the "all listings from this seller" link on a detail page. */
  sellerId: string;
  sort: SortValue;
  page: number;
  limit: number;
}

/** What `searchParams` looks like in a Next.js Server Component. */
export type RawSearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function allValues(value: string | string[] | undefined): string[] {
  if (Array.isArray(value)) return value;
  return value ? [value] : [];
}

function parsePositiveInt(value: string, fallback: number, max?: number) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return max ? Math.min(parsed, max) : parsed;
}

function parseMoney(value: string): number | null {
  if (!value.trim()) return null;
  const parsed = Number.parseInt(value.replace(/[^\d]/g, ""), 10);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

function isSortValue(value: string): value is SortValue {
  return SORT_OPTIONS.some((option) => option.value === value);
}

function isCondition(value: string): value is ListingCondition {
  return (CONDITIONS as string[]).includes(value);
}

/**
 * Reads the URL into a normalised filter set.
 *
 * Deliberately forgiving: a hand-edited or stale URL should narrow the
 * results oddly, never crash the page. Unknown sorts and conditions are
 * dropped, and an inverted price range is corrected rather than rejected.
 */
export function parseListingFilters(
  params: RawSearchParams,
  scope?: ListingScope,
): ListingFilters {
  let minPrice = parseMoney(firstValue(params.minPrice));
  let maxPrice = parseMoney(firstValue(params.maxPrice));

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  const sortRaw = firstValue(params.sort);

  return {
    ...(scope ? { scope } : {}),
    search: firstValue(params.search).trim(),
    // In a scope the path names the category, so a ?category= is ignored.
    category: scope ? scope.categoryId : firstValue(params.category).trim(),
    minPrice,
    maxPrice,
    condition: allValues(params.condition).filter(isCondition),
    location: firstValue(params.location).trim(),
    sellerId: firstValue(params.sellerId).trim(),
    sort: isSortValue(sortRaw) ? sortRaw : DEFAULT_SORT,
    page: parsePositiveInt(firstValue(params.page), 1),
    limit: parsePositiveInt(firstValue(params.limit), DEFAULT_LIMIT, MAX_LIMIT),
  };
}

/**
 * The API query for a filter set. Defaults are omitted so the request URL
 * — and therefore the fetch cache key — stays stable.
 */
export function toListingQuery(filters: ListingFilters) {
  return {
    ...(filters.search ? { search: filters.search } : {}),
    ...(filters.category ? { category: filters.category } : {}),
    ...(filters.minPrice !== null ? { minPrice: filters.minPrice } : {}),
    ...(filters.maxPrice !== null ? { maxPrice: filters.maxPrice } : {}),
    ...(filters.condition.length ? { condition: filters.condition } : {}),
    ...(filters.location ? { location: filters.location } : {}),
    ...(filters.sellerId ? { sellerId: filters.sellerId } : {}),
    sort: filters.sort,
    page: filters.page,
    limit: filters.limit,
  };
}

/** Which filters are narrowing the results — sort and page are not filters. */
export function activeFilterCount(filters: ListingFilters): number {
  return (
    (filters.search ? 1 : 0) +
    (filters.category && !filters.scope ? 1 : 0) +
    (filters.minPrice !== null || filters.maxPrice !== null ? 1 : 0) +
    filters.condition.length +
    (filters.location ? 1 : 0) +
    (filters.sellerId ? 1 : 0)
  );
}

export function hasActiveFilters(filters: ListingFilters): boolean {
  return activeFilterCount(filters) > 0;
}

export type FilterPatch = Partial<
  Omit<ListingFilters, "page"> & { page: number }
>;

/**
 * Builds the next query string.
 *
 * Any change other than paging resets to page 1 — otherwise narrowing the
 * results while on page 7 strands the visitor on an empty page.
 */
export function buildListingQueryString(
  current: ListingFilters,
  patch: FilterPatch,
): string {
  const next: ListingFilters = { ...current, ...patch };
  const onlyPaging = Object.keys(patch).length === 1 && "page" in patch;
  if (!onlyPaging) next.page = patch.page ?? 1;

  const params = new URLSearchParams();

  if (next.search) params.set("search", next.search);
  if (next.category && !next.scope) params.set("category", next.category);
  if (next.minPrice !== null) params.set("minPrice", String(next.minPrice));
  if (next.maxPrice !== null) params.set("maxPrice", String(next.maxPrice));
  for (const condition of next.condition) params.append("condition", condition);
  if (next.location) params.set("location", next.location);
  if (next.sellerId) params.set("sellerId", next.sellerId);
  if (next.sort !== DEFAULT_SORT) params.set("sort", next.sort);
  if (next.page > 1) params.set("page", String(next.page));
  if (next.limit !== DEFAULT_LIMIT) params.set("limit", String(next.limit));

  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

export function listingsHref(current: ListingFilters, patch: FilterPatch) {
  const basePath = current.scope?.basePath ?? "/listings";
  return `${basePath}${buildListingQueryString(current, patch)}`;
}

export interface ActiveChip {
  key: string;
  label: string;
  /** The patch that removes this one filter. */
  remove: FilterPatch;
}

/** The removable chips shown under the page header (docs/05 §5). */
export function activeFilterChips(
  filters: ListingFilters,
  categoryName?: string,
): ActiveChip[] {
  const chips: ActiveChip[] = [];

  if (filters.search) {
    chips.push({
      key: "search",
      label: `“${filters.search}”`,
      remove: { search: "" },
    });
  }

  if (filters.category && !filters.scope) {
    chips.push({
      key: "category",
      label: categoryName ?? "Category",
      remove: { category: "" },
    });
  }

  if (filters.minPrice !== null || filters.maxPrice !== null) {
    const min = filters.minPrice;
    const max = filters.maxPrice;
    const label =
      min !== null && max !== null
        ? `৳ ${min.toLocaleString("en-BD")} – ${max.toLocaleString("en-BD")}`
        : min !== null
          ? `From ৳ ${min.toLocaleString("en-BD")}`
          : `Up to ৳ ${(max as number).toLocaleString("en-BD")}`;

    chips.push({
      key: "price",
      label,
      remove: { minPrice: null, maxPrice: null },
    });
  }

  for (const condition of filters.condition) {
    chips.push({
      key: `condition-${condition}`,
      label: CONDITION_LABELS[condition],
      remove: {
        condition: filters.condition.filter((c) => c !== condition),
      },
    });
  }

  if (filters.location) {
    chips.push({
      key: "location",
      label: filters.location,
      remove: { location: "" },
    });
  }

  if (filters.sellerId) {
    chips.push({
      key: "seller",
      label: "One seller",
      remove: { sellerId: "" },
    });
  }

  return chips;
}

/** "Showing 13–24 of 248" */
export function resultRangeLabel(
  page: number,
  limit: number,
  total: number,
): string {
  if (total === 0) return "No results";
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);
  return `Showing ${from.toLocaleString("en-BD")}–${to.toLocaleString("en-BD")} of ${total.toLocaleString("en-BD")}`;
}

/**
 * Page numbers to render, with `null` for a gap.
 * Keeps the control a fixed width however many pages there are.
 */
export function paginationRange(
  page: number,
  totalPages: number,
  siblings = 1,
): Array<number | null> {
  if (totalPages <= 1) return totalPages === 1 ? [1] : [];

  const pages = new Set<number>([1, totalPages]);
  for (let i = page - siblings; i <= page + siblings; i++) {
    if (i >= 1 && i <= totalPages) pages.add(i);
  }

  const sorted = [...pages].sort((a, b) => a - b);
  const output: Array<number | null> = [];

  for (let i = 0; i < sorted.length; i++) {
    const gap = i > 0 ? sorted[i] - sorted[i - 1] : 0;
    // A gap of exactly one page is shown as that page: "1 2 … 4" wastes the
    // same space as "1 2 3 4" while hiding a reachable page.
    if (gap === 2) output.push(sorted[i] - 1);
    else if (gap > 2) output.push(null);
    output.push(sorted[i]);
  }

  return output;
}
