import type { Metadata } from "next";

import { ListingBrowser } from "@/components/listings/listing-browser";
import { categoriesService, listingsService } from "@/lib/api";
import { parseListingFilters, type RawSearchParams } from "@/lib/listing-filters";

import type { CategorySummary } from "@/types";

export const metadata: Metadata = {
  title: "Browse listings",
  description:
    "Search verified, moderated listings of pre-owned goods across Bangladesh.",
};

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

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header>
        <h1 className="font-display text-display-md text-ink">Browse listings</h1>
        <p className="mt-2 text-ink-500">
          Every listing here has been approved by an admin before going live.
        </p>
      </header>

      <ListingBrowser
        filters={filters}
        categories={categories}
        locations={locations}
        emptyCopy={{
          title: "No listings available yet",
          description:
            "Nothing has been approved for the marketplace so far. Check back soon.",
          action: { label: "Back to homepage", href: "/" },
        }}
      />
    </div>
  );
}
