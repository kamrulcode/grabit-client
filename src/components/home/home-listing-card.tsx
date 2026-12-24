import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";

import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { CONDITION_LABELS } from "@/lib/listing-filters";
import { cn } from "@/lib/utils";

import type { Listing } from "@/types";

const priceFormatter = new Intl.NumberFormat("en-BD");

/** The home page's listing card: pill condition and price, no border. */
export function HomeListingCard({ listing, eager }: { listing: Listing; eager: boolean }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[0.625rem] bg-paper-200 transition-[translate,box-shadow] duration-300 focus-within:shadow-md hover:-translate-y-1 hover:shadow-md">
      <div className="relative aspect-[16/10] overflow-hidden bg-strip">
        {listing.image ? (
          <Image
            src={listing.image}
            alt={listing.imageAlt}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        ) : null}

        <span
          className={cn(
            "absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[0.625rem] font-bold uppercase tracking-wide",
            listing.condition === "used"
              ? "bg-[#14344c] text-[#faf8f4]"
              : "bg-brand text-on-brand",
          )}
        >
          <span className="sr-only">Condition: </span>
          {CONDITION_LABELS[listing.condition]}
        </span>

        <WishlistButton
          listingId={listing.id}
          title={listing.title}
          className="absolute right-2.5 top-2.5 z-10 size-8 border-0 bg-surface hover:bg-paper-200 dark:bg-surface dark:hover:bg-paper-200"
        />
      </div>

      <div className="flex flex-1 flex-col p-3">
        <p className="text-[0.625rem] font-bold uppercase tracking-wider text-ink-500">
          {listing.category.name}
        </p>
        <h3 className="mt-1.5 line-clamp-2 font-sans text-sm font-bold leading-snug text-ink">
          {/* The link's ::after covers the card; the heart sits above it. */}
          <Link href={`/listings/${listing.id}`} className="after:absolute after:inset-0">
            {listing.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-normal text-ink-500">
          {listing.description}
        </p>

        <div className="mt-auto pt-2 text-xs text-ink-500">
          <p className="flex items-center gap-1.5">
            <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="sr-only">Location: </span>
            <span className="truncate">{listing.location}</span>
          </p>
          <p className="mt-1 flex items-center gap-1">
            <span className="sr-only">Seller: </span>
            <span className="truncate">{listing.seller.businessName ?? listing.seller.name}</span>
            {listing.seller.isVerified ? (
              <BadgeCheck className="size-3.5 shrink-0" aria-label="Verified seller" />
            ) : null}
            <span className="ml-auto flex shrink-0 items-center gap-1 tabular-nums">
              <Star className="size-3 fill-current" aria-hidden="true" />
              {listing.seller.ratingAvg.toFixed(1)}
              <span className="sr-only">out of 5</span>
            </span>
          </p>

          <div className="mt-2.5 flex items-center justify-between gap-3">
            <span className="rounded-full bg-brand px-3 py-1 text-sm font-bold tabular-nums text-on-brand">
              <span className="sr-only">Price: </span>৳&nbsp;{priceFormatter.format(listing.price)}
            </span>
            <span className="text-[0.6875rem]">{listing.postedAgo}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
