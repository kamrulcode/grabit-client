import { Suspense } from "react";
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
import { Reveal } from "@/components/motion/reveal";
import { ListingCard } from "@/components/shared/listing-card";
import { listingsService } from "@/lib/api";
import {
  hasActiveFilters,
  toListingQuery,
  type ListingFilters,
} from "@/lib/listing-filters";

import type { CategorySummary, Listing } from "@/types";

const numberFormatter = new Intl.NumberFormat("en-BD");

/** What to say when there is nothing to show and no filter is to blame. */
export interface EmptyCopy {
  title: string;
  description: string;
  action: { label: string; href: string };
}

/**
 * Search, filters, sort, results and pagination — shared by `/listings` and
 * the category pages. Everything is driven by `filters`, which came from the
 * URL, so the API does all of the filtering.
 */
export function ListingBrowser({
  filters,
  categories,
  locations,
  emptyCopy,
}: {
  filters: ListingFilters;
  categories: CategorySummary[];
  locations: string[];
  emptyCopy: EmptyCopy;
}) {
  const selectedCategory = categories.find((c) => c.id === filters.category);

  return (
    <>
      {hasActiveFilters(filters) ? (
        <div className="flex items-center gap-3">
          <ActiveFilterChips filters={filters} categoryName={selectedCategory?.name} />
          <ClearFiltersButton filters={filters} className="mt-4 shrink-0" />
        </div>
      ) : null}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <ListingSearch filters={filters} />
        <div className="flex items-center gap-3">
          <FilterSheet filters={filters} categories={categories} locations={locations} />
          <ListingSort filters={filters} />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <FilterRail filters={filters} categories={categories} locations={locations} />
          </div>
        </aside>

        <section id="results" className="min-w-0 scroll-mt-24">
          {/* Keyed so a filter change shows the skeleton, not stale results. */}
          <Suspense
            key={JSON.stringify(toListingQuery(filters))}
            fallback={<ListingGridSkeleton count={filters.limit} />}
          >
            <ListingResults filters={filters} emptyCopy={emptyCopy} />
          </Suspense>
        </section>
      </div>
    </>
  );
}

async function ListingResults({
  filters,
  emptyCopy,
}: {
  filters: ListingFilters;
  emptyCopy: EmptyCopy;
}) {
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
    // Nothing at all is a different problem from filters that are too narrow.
    return hasActiveFilters(filters) ? (
      <EmptyState
        icon={PackageSearch}
        title="No listings match these filters"
        description="Try widening the price range, clearing a condition, or searching for something broader."
      />
    ) : (
      <EmptyState icon={PackageSearch} {...emptyCopy} />
    );
  }

  return (
    <>
      <p className="font-mono text-sm tabular-nums text-ink-500">
        {numberFormatter.format(total)} {total === 1 ? "listing" : "listings"}
      </p>

      <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-6 xl:grid-cols-3">
        {listings.map((listing, index) => (
          <Reveal as="li" key={listing.id} index={index} className="h-full">
            <ListingCard listing={listing} priority={index < 3} />
          </Reveal>
        ))}
      </ul>

      <ListingPagination filters={filters} total={total} totalPages={totalPages} />
    </>
  );
}
