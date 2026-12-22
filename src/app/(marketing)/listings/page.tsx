import { Suspense } from "react";
import type { Metadata } from "next";
import { PackageSearch } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ListingGridSkeleton } from "@/components/feedback/skeletons";
import {
  ClearFiltersButton,
  ListingFilters as FilterRail,
} from "@/components/listings/listing-filters";
import { ListingPagination } from "@/components/listings/listing-pagination";
import {
  ActiveFilterChips,
  FilterSheet,
  ListingSearch,
  ListingSort,
} from "@/components/listings/listing-toolbar";
import { ListingCard } from "@/components/shared/listing-card";
import { categoriesService, listingsService } from "@/lib/api";
import {
  hasActiveFilters,
  parseListingFilters,
  toListingQuery,
  type ListingFilters,
  type RawSearchParams,
} from "@/lib/listing-filters";

import type { CategorySummary, Listing } from "@/types";

export const metadata: Metadata = {
  title: "Browse listings",
  description:
    "Search verified, moderated listings of pre-owned goods across Bangladesh.",
};

const numberFormatter = new Intl.NumberFormat("en-BD");

/**
 * Browse Listings — docs/05 §5, and the delivery vehicle for Challenge 2.
 *
 * Every filter, the sort and the page number live in the URL. This is a
 * Server Component, so changing any of them produces a fresh
 * `GET /listings?...` with new query parameters, which the API answers with
 * MongoDB query operators. The browser is never handed a full dataset to
 * filter — it only ever receives the page it asked for.
 */
export default async function ListingsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const filters = parseListingFilters(await searchParams);

  // The rail's own data is independent of the result set, so a slow or
  // failed listings query never costs the visitor their filters.
  const [categories, locations] = await Promise.all([
    categoriesService
      .list({ limit: 24 }, { next: { revalidate: 300 }, anonymous: true })
      .catch(() => [] as CategorySummary[]),
    listingsService
      .locations({ next: { revalidate: 600 }, anonymous: true })
      .catch(() => [] as string[]),
  ]);

  const selectedCategory = categories.find((c) => c.id === filters.category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header>
        <h1 className="font-display text-display-md text-ink">Browse listings</h1>
        <p className="mt-2 text-ink-500">
          Every listing here has been approved by an admin before going live.
        </p>

        <div className="mt-4 flex items-center gap-3">
          <ActiveFilterChips
            filters={filters}
            categoryName={selectedCategory?.name}
          />
          {hasActiveFilters(filters) ? (
            <ClearFiltersButton filters={filters} className="shrink-0" />
          ) : null}
        </div>
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <ListingSearch filters={filters} />
        <div className="flex items-center gap-3">
          <FilterSheet
            filters={filters}
            categories={categories}
            locations={locations}
          />
          <ListingSort filters={filters} />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <FilterRail
              filters={filters}
              categories={categories}
              locations={locations}
            />
          </div>
        </aside>

        <section id="results" className="min-w-0 scroll-mt-24">
          {/*
            Keyed on the serialised filters so a filter change swaps in the
            skeleton again instead of leaving stale results on screen.
          */}
          <Suspense
            key={JSON.stringify(toListingQuery(filters))}
            fallback={<ListingGridSkeleton count={filters.limit} />}
          >
            <ListingResults filters={filters} />
          </Suspense>
        </section>
      </div>
    </div>
  );
}

async function ListingResults({ filters }: { filters: ListingFilters }) {
  let listings: Listing[];
  let total = 0;
  let totalPages = 1;

  try {
    const result = await listingsService.browse(toListingQuery(filters), {
      next: { revalidate: 60 },
      anonymous: true,
    });
    listings = result.data;
    total = result.meta.total;
    totalPages = result.meta.totalPages;
  } catch {
    return (
      <ErrorState
        title="We couldn't load listings"
        description="The marketplace is not responding right now. Your filters are still here — try again in a moment."
      />
    );
  }

  if (listings.length === 0) {
    // Two distinct messages: nothing to show at all is a different problem
    // from filters that are too narrow (docs/05 §5).
    return hasActiveFilters(filters) ? (
      <EmptyState
        icon={PackageSearch}
        title="No listings match these filters"
        description="Try widening the price range, clearing a condition, or searching for something broader."
      />
    ) : (
      <EmptyState
        icon={PackageSearch}
        title="No listings available yet"
        description="Nothing has been approved for the marketplace so far. Check back soon."
        action={{ label: "Back to homepage", href: "/" }}
      />
    );
  }

  return (
    <>
      <p className="font-mono text-sm tabular-nums text-ink-500">
        {numberFormatter.format(total)}{" "}
        {total === 1 ? "listing" : "listings"}
      </p>

      <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
        {listings.map((listing, index) => (
          <li key={listing.id} className="h-full">
            <ListingCard listing={listing} priority={index < 3} />
          </li>
        ))}
      </ul>

      <ListingPagination
        filters={filters}
        total={total}
        totalPages={totalPages}
      />
    </>
  );
}
