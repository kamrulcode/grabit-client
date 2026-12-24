import { Reveal } from "@/components/motion/reveal";
import { ListingCard } from "@/components/shared/listing-card";
import { listingsService } from "@/lib/api";

import type { Listing } from "@/types";

/** Four more from the same category. Optional, so omitted if empty or failed. */
export async function RelatedListings({
  categoryId,
  listingId,
}: {
  categoryId: string;
  listingId: string;
}) {
  let listings: Listing[];

  try {
    const result = await listingsService.browse(
      { category: categoryId, exclude: listingId, limit: 4 },
      { next: { revalidate: 300 }, anonymous: true },
    );
    listings = result.data;
  } catch {
    return null;
  }

  if (listings.length === 0) return null;

  return (
    <section aria-labelledby="related-heading" className="mt-16 border-t border-line pt-10">
      <h2 id="related-heading" className="font-display text-2xl font-bold text-ink">
        More in this category
      </h2>
      <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {listings.map((listing, index) => (
          <Reveal as="li" key={listing.id} index={index} className="h-full">
            <ListingCard listing={listing} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
