"use client";

import { Heart } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { Reveal } from "@/components/motion/reveal";
import { ListingCard } from "@/components/shared/listing-card";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import type { WishlistItem } from "@/lib/api";

export const WISHLIST_GRID = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export function EmptyWishlist() {
  return (
    <EmptyState
      icon={Heart}
      title="Your wishlist is empty"
      description="Tap the heart on a listing to keep it here and hear about price drops."
      action={{ label: "Browse listings", href: "/listings" }}
    />
  );
}

/** The loaded list, less whatever has been removed since. */
export function WishlistGrid({ items }: { items: WishlistItem[] }) {
  const wishlist = useWishlist();
  const visible = items.filter(({ listing }) => !wishlist.isRemoved(listing.id));

  if (visible.length === 0) return <EmptyWishlist />;

  return (
    <>
      <p className="mb-4 text-sm text-ink-500">
        {visible.length} saved {visible.length === 1 ? "listing" : "listings"}
      </p>
      <ul className={WISHLIST_GRID}>
        {visible.map(({ listing, unavailable }, index) => (
          <Reveal as="li" key={listing.id} index={index}>
            <ListingCard listing={listing} unavailable={unavailable} hideRating />
          </Reveal>
        ))}
      </ul>
    </>
  );
}
