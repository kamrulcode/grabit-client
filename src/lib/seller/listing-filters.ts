import type { ListingStatus } from "@/types";

/** URL contract for `/dashboard/seller/listings` (docs/05 §27). */
export const SELLER_LISTINGS_PATH = "/dashboard/seller/listings";
export const SELLER_LISTINGS_PAGE_SIZE = 10;

export const LISTING_STATUS_TABS: ListingStatus[] = [
  "pending",
  "approved",
  "rejected",
  "sold",
];

export const LISTING_SORTS = [
  { value: "newest", label: "Newest" },
  { value: "popular", label: "Most viewed" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
] as const;

export type ListingSort = (typeof LISTING_SORTS)[number]["value"];

export interface SellerListingFilters {
  status?: ListingStatus;
  search?: string;
  sort: ListingSort;
  page: number;
}

type Params = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

export function parseSellerListingFilters(params: Params): SellerListingFilters {
  const status = LISTING_STATUS_TABS.find((value) => value === first(params.status));
  const sort =
    LISTING_SORTS.find((option) => option.value === first(params.sort))?.value ??
    "newest";
  const search = first(params.search).slice(0, 100);
  const page = Number(first(params.page));

  return {
    ...(status ? { status } : {}),
    ...(search ? { search } : {}),
    sort,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

/** A change to any filter returns to page 1. */
export function sellerListingsHref(
  filters: SellerListingFilters,
  changes: Partial<SellerListingFilters> = {},
): string {
  const next = { ...filters, page: 1, ...changes };
  const query = new URLSearchParams();

  if (next.status) query.set("status", next.status);
  if (next.search) query.set("search", next.search);
  if (next.sort !== "newest") query.set("sort", next.sort);
  if (next.page > 1) query.set("page", String(next.page));

  const qs = query.toString();
  return qs ? `${SELLER_LISTINGS_PATH}?${qs}` : SELLER_LISTINGS_PATH;
}
