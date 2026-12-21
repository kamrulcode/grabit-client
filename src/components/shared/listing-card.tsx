import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Heart, MapPin, Star } from "lucide-react";

import { ConditionStamp } from "@/components/shared/condition-stamp";
import { GrabTag } from "@/components/shared/grab-tag";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { Listing } from "@/types";

interface ListingCardProps {
  listing: Listing;
  /** Priority-load the image — use for the first row above the fold. */
  priority?: boolean;
  className?: string;
}

/**
 * The equal-height card contract from docs/04-ui-ux-design.md §6.4:
 * `h-full flex flex-col`, a fixed 4:3 media box, two-line clamps on the
 * title and description, and a footer pinned with `mt-auto`. Every grid
 * that uses this component is therefore consistent by construction.
 */
export function ListingCard({ listing, priority = false, className }: ListingCardProps) {
  const sellerLabel = listing.seller.businessName ?? listing.seller.name;

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface transition-[transform,border-color,box-shadow] duration-200",
        "hover:-translate-y-0.5 hover:border-primary hover:shadow-md",
        "focus-within:border-primary focus-within:shadow-md",
        className,
      )}
    >
      {/* Fixed media box — a portrait phone photo and a landscape sofa photo
          occupy identical space. */}
      <div className="relative aspect-[4/3] overflow-hidden bg-paper-200">
        <Image
          src={listing.image}
          alt={listing.imageAlt}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
          className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
        />

        <div className="absolute left-3 top-3">
          <ConditionStamp condition={listing.condition} />
        </div>

        {/* Visual placeholder — wishlist is not wired up yet. */}
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Save ${listing.title} to wishlist`}
          className="absolute right-3 top-3 size-9 rounded-full border-line bg-surface/90 text-ink-700 backdrop-blur-sm hover:bg-surface hover:text-clay-700"
        >
          <Heart className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-overline uppercase text-primary">{listing.category.name}</p>

        <h3 className="mt-2 line-clamp-2 font-display text-lg leading-snug font-semibold text-ink">
          <Link
            href={`/listings/${listing.id}`}
            className="underline-offset-4 hover:underline focus-visible:underline"
          >
            {listing.title}
          </Link>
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
            <dd className="ml-auto flex shrink-0 items-center gap-1 font-mono text-xs tabular-nums text-ink-700">
              <Star className="size-3.5 fill-brand-dark text-brand-dark" aria-hidden="true" />
              {listing.seller.ratingAvg.toFixed(1)}
              <span className="sr-only">out of 5</span>
            </dd>
          </div>
        </dl>

        {/* Pinned footer keeps every card the same height. */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <GrabTag price={listing.price} />
          <span className="text-xs text-ink-300">{listing.postedAgo}</span>
        </div>
      </div>
    </article>
  );
}
