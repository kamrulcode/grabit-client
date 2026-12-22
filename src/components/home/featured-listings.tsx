import { PackageSearch } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ListingGridSkeleton } from "@/components/feedback/skeletons";
import { ListingCard } from "@/components/shared/listing-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { listingsService } from "@/lib/api";

import type { Listing } from "@/types";

const FEATURED_LIMIT = 8;

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <section id="listings" className="border-b border-line bg-surface py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Fresh on Grabit"
          title="Featured listings"
          description="Hand-picked items from approved sellers across Bangladesh."
          action={{ label: "Explore all listings", href: "/listings" }}
        />
        {children}
      </div>
    </section>
  );
}

/** Streamed while the listings request is in flight. */
export function FeaturedListingsFallback() {
  return (
    <SectionShell>
      <ListingGridSkeleton count={FEATURED_LIMIT} />
    </SectionShell>
  );
}

/**
 * Featured listings, from `GET /listings?isFeatured=true&status=approved`.
 *
 * Only approved listings are ever returned by that endpoint (docs/08 §6.1),
 * so nothing unmoderated can reach the homepage.
 */
export async function FeaturedListings() {
  let listings: Listing[];

  try {
    const result = await listingsService.featured(FEATURED_LIMIT, {
      next: { revalidate: 300 },
      anonymous: true,
    });
    listings = result.data;
  } catch {
    return (
      <SectionShell>
        <ErrorState
          className="mt-10"
          title="We couldn't load featured listings"
          description="The marketplace is not responding right now. Everything else on this page still works."
        />
      </SectionShell>
    );
  }

  if (listings.length === 0) {
    return (
      <SectionShell>
        <EmptyState
          className="mt-10"
          icon={PackageSearch}
          title="No featured listings yet"
          description="Nothing has been featured so far. There is plenty more in the full marketplace."
          action={{ label: "Browse all listings", href: "/listings" }}
        />
      </SectionShell>
    );
  }

  return (
    <SectionShell>
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
        {listings.map((listing, index) => (
          <li key={listing.id} className="h-full">
            <ListingCard listing={listing} priority={index < 4} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
