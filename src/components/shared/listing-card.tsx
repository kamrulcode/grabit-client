import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, MapPin, Star } from "lucide-react";

import { ConditionStamp } from "@/components/shared/condition-stamp";
import { GrabTag } from "@/components/shared/grab-tag";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { cn } from "@/lib/utils";

import type { Listing } from "@/types";

interface ListingCardProps {
  listing: Listing;
  /** Priority-load the image — use for the first row above the fold. */
  priority?: boolean;
  className?: string;
  /** Why it can't be bought now; dims the card. Only a sold one stays linked. */
  unavailable?: string | null;
  /** For data that carries no seller rating. */
  hideRating?: boolean;
}

/**
 * The equal-height card contract from docs/04-ui-ux-design.md §6.4:
 * `h-full flex flex-col`, a fixed 4:3 media box, two-line clamps on the
 * title and description, and a footer pinned with `mt-auto`. Every grid
 * that uses this component is therefore consistent by construction.
 */
export function ListingCard({
  listing,
  priority = false,
  className,
  unavailable = null,
  hideRating = false,
}: ListingCardProps) {
  const sellerLabel = listing.seller.businessName ?? listing.seller.name;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface transition-[translate,border-color,box-shadow] duration-300",
        "hover:-translate-y-1 hover:border-primary hover:shadow-md",
        "focus-within:border-primary focus-within:shadow-md",
        className,
      )}
    >
      {/* Fixed media box — a portrait phone photo and a landscape sofa photo
          occupy identical space. */}
      <div className="relative aspect-[4/3] overflow-hidden bg-paper-200">
        {listing.image ? (
          <Image
            src={listing.image}
            alt={listing.imageAlt}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            priority={priority}
            className={cn(
              "object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]",
              unavailable && "opacity-45 grayscale",
            )}
          />
        ) : null}
        {unavailable ? (
          <p className="absolute bottom-3 left-3 rounded-sm bg-band px-2 py-1 text-xs font-semibold text-band-foreground">
            {unavailable}
          </p>
        ) : null}

        <div className="absolute left-3 top-3">
          <ConditionStamp condition={listing.condition} />
        </div>

        <WishlistButton
          listingId={listing.id}
          title={listing.title}
          className="absolute right-3 top-3 z-10"
        />
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-overline uppercase text-primary">{listing.category.name}</p>

        <h3 className="mt-2 line-clamp-2 font-display text-lg leading-snug font-semibold text-ink">
          {unavailable && unavailable !== "Sold" ? (
            listing.title
          ) : (
            // The link's ::after covers the card, so the image and body open
            // the listing too. The wishlist button sits above it (z-10).
            <Link
              href={`/listings/${listing.id}`}
              className="underline-offset-4 after:absolute after:inset-0 hover:underline focus-visible:underline"
            >
              {listing.title}
            </Link>
          )}
        </h3>

        <p className="mt-2 line-clamp-2 text-sm text-ink-500">{listing.description}</p>

        <dl className="mt-4 space-y-1.5 text-sm text-ink-500">
          <div className="flex items-center gap-2">
            <dt className="sr-only">Location</dt>
            <MapPin className="size-4 shrink-0 text-ink-300" aria-hidden="true" />
            <dd className="truncate">{listing.location}</dd>
          </div>
          <div className="flex items-center gap-2">
            <dt className="sr-only">Seller</dt>
            <dd className="flex min-w-0 items-center gap-1.5">
              <span className="truncate">{sellerLabel}</span>
              {listing.seller.isVerified ? (
                <BadgeCheck
                  className="size-4 shrink-0 text-primary"
                  aria-label="Verified seller"
                />
              ) : null}
            </dd>
            {hideRating ? null : (
              <dd className="ml-auto flex shrink-0 items-center gap-1 font-mono text-xs tabular-nums text-ink-700">
                <Star className="size-3.5 fill-brand-dark text-brand-dark" aria-hidden="true" />
                {listing.seller.ratingAvg.toFixed(1)}
                <span className="sr-only">out of 5</span>
              </dd>
            )}
          </div>
        </dl>

        {/* Pinned footer keeps every card the same height. */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <GrabTag price={listing.price} />
          <span className="text-xs text-ink-500">{listing.postedAgo}</span>
        </div>
      </div>
    </article>
  );
}
