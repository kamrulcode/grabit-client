import Link from "next/link";
import { ArrowRight, PackageSearch } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ListingGridSkeleton } from "@/components/feedback/skeletons";
import { HomeListingCard } from "@/components/home/home-listing-card";
import { SectionIntro } from "@/components/home/section-intro";
import { Reveal } from "@/components/motion/reveal";
import { homeContainer, navyButton } from "@/components/home/styles";
import { listingsService } from "@/lib/api";
import { cn } from "@/lib/utils";

import type { Listing } from "@/types";

const FEATURED_LIMIT = 8;

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <section id="listings" className="scroll-mt-16 bg-paper pb-14 pt-6">
      <div className={homeContainer}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionIntro
            eyebrow="Fresh on Grabit"
            title="Featured listings"
            description="Hand-picked items from approved sellers across Bangladesh."
          />
          <Link href="/listings" className={cn(navyButton, "h-10 self-start text-xs sm:self-auto")}>
            Explore all listings
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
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
      <ul className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {listings.map((listing, index) => (
          <Reveal as="li" key={listing.id} index={index} className="h-full">
            <HomeListingCard listing={listing} eager={index < 4} />
          </Reveal>
        ))}
      </ul>
    </SectionShell>
  );
}
