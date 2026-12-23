import Link from "next/link";
import { Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ListingCounts } from "@/lib/api";
import {
  LISTING_SORTS,
  LISTING_STATUS_TABS,
  SELLER_LISTINGS_PATH,
  sellerListingsHref,
  type SellerListingFilters,
} from "@/lib/seller/listing-filters";
import { cn } from "@/lib/utils";

/** Status tabs are links and search is a GET form, so each view has a URL. */
export function ListingToolbar({
  filters,
  counts,
}: {
  filters: SellerListingFilters;
  /** `null` when the counts request failed; the tabs still work. */
  counts: ListingCounts | null;
}) {
  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Filter by listing status" className="-mx-1 overflow-x-auto">
        <ul className="flex gap-2 px-1 py-1">
          {[undefined, ...LISTING_STATUS_TABS].map((status) => {
            const active = filters.status === status;

            return (
              <li key={status ?? "all"}>
                <Link
                  href={sellerListingsHref(filters, { status })}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-line bg-surface text-ink-700 hover:text-ink",
                  )}
                >
                  {status ?? "All"}
                  {counts ? (
                    <span className="font-mono text-xs">{counts[status ?? "total"]}</span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <form
        key={sellerListingsHref(filters)}
        action={SELLER_LISTINGS_PATH}
        role="search"
        className="flex flex-col gap-2 sm:flex-row"
      >
        {filters.status ? <input type="hidden" name="status" value={filters.status} /> : null}

        <div className="relative flex-1">
          <label htmlFor="listing-search" className="sr-only">
            Search your listings
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
            aria-hidden="true"
          />
          <Input
            id="listing-search"
            name="search"
            type="search"
            maxLength={100}
            defaultValue={filters.search}
            placeholder="Search your listings"
            className="h-10 pl-9"
          />
        </div>

        <label htmlFor="listing-sort" className="sr-only">
          Sort by
        </label>
        <select
          id="listing-sort"
          name="sort"
          defaultValue={filters.sort}
          className="h-10 rounded-md border border-input bg-secondary px-3 text-sm text-ink"
        >
          {LISTING_SORTS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <Button type="submit" className="h-10">
          Apply
        </Button>
      </form>
    </div>
  );
}
