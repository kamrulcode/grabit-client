import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Package, PackageSearch, Plus } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { ListingTable } from "@/components/seller/listings/listing-table";
import { ListingToolbar } from "@/components/seller/listings/listing-toolbar";
import { Pagination } from "@/components/shared/pagination";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { listingsService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import {
  parseSellerListingFilters,
  SELLER_LISTINGS_PAGE_SIZE,
  SELLER_LISTINGS_PATH,
  sellerListingsHref,
  type SellerListingFilters,
} from "@/lib/seller/listing-filters";

export const metadata: Metadata = {
  title: "My listings",
};

async function Toolbar({ filters }: { filters: SellerListingFilters }) {
  const counts = await loadSection(async () =>
    listingsService.counts(await apiSessionOptions()),
  );

  return (
    <ListingToolbar
      filters={filters}
      counts={counts.status === "ok" ? counts.data : null}
    />
  );
}

async function Results({ filters }: { filters: SellerListingFilters }) {
  const result = await loadSection(async () =>
    listingsService.mine(
      { ...filters, limit: SELLER_LISTINGS_PAGE_SIZE },
      await apiSessionOptions(),
    ),
  );

  if (result.status !== "ok") {
    return <SectionProblem status={result.status} icon={Package} what="listings" />;
  }

  const { listings, total, totalPages } = result.data;

  if (listings.length === 0) {
    const narrowed = filters.status || filters.search || filters.page > 1;

    return narrowed ? (
      <EmptyState
        icon={PackageSearch}
        title={
          filters.status && !filters.search
            ? `No ${filters.status} listings`
            : "No listings match"
        }
        description="Try another tab or search."
        action={{ label: "Show all listings", href: SELLER_LISTINGS_PATH }}
      />
    ) : (
      <EmptyState
        icon={Package}
        title="You haven't created any listings yet"
        description="Add your first item. An admin reviews it before it goes live."
        action={{ label: "Create your first listing", href: `${SELLER_LISTINGS_PATH}/create` }}
      />
    );
  }

  return (
    <>
      <ListingTable listings={listings} />
      <Pagination
        label="Listing pages"
        className="mt-6 pt-6"
        page={filters.page}
        limit={SELLER_LISTINGS_PAGE_SIZE}
        total={total}
        totalPages={totalPages}
        hrefFor={(page) => sellerListingsHref(filters, { page })}
      />
    </>
  );
}

/** My Listings — docs/05 §27. The API scopes the list to the token's seller. */
export default async function SellerListingsPage({
  searchParams,
}: PageProps<"/dashboard/seller/listings">) {
  await requireRole("seller", SELLER_LISTINGS_PATH);
  const filters = parseSellerListingFilters(await searchParams);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-end">
        <Link href={`${SELLER_LISTINGS_PATH}/create`} className={buttonVariants()}>
          <Plus className="size-4" aria-hidden="true" />
          Create listing
        </Link>
      </div>

      <Suspense fallback={<ListingToolbar filters={filters} counts={null} />}>
        <Toolbar filters={filters} />
      </Suspense>

      <Suspense
        key={sellerListingsHref(filters, { page: filters.page })}
        fallback={
          <div role="status" aria-label="Loading listings" className="flex flex-col gap-3">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        }
      >
        <Results filters={filters} />
      </Suspense>
    </div>
  );
}
