import Link from "next/link";
import { Star } from "lucide-react";

import { OrderThumbnail } from "@/components/orders/order-thumbnail";
import { ConditionStamp } from "@/components/shared/condition-stamp";
import type { AssistantListing } from "@/lib/api";
import { formatTaka } from "@/lib/format";

/** A compact listing card for a real listing the server returned. */
export function AssistantListingSuggestion({
  listing,
  onNavigate,
}: {
  listing: AssistantListing;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={`/listings/${listing.id}`}
      onClick={onNavigate}
      className="flex gap-3 rounded-md border border-line bg-surface p-2 transition-colors hover:border-primary focus-visible:border-primary"
    >
      <OrderThumbnail image={listing.image} className="size-16" />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-sm font-semibold text-ink">
          {listing.title}
        </span>
        <span className="mt-0.5 block truncate text-xs text-ink-500">
          {[listing.category, listing.location].filter(Boolean).join(" · ")}
        </span>
        <span className="mt-1.5 flex items-center gap-2">
          <span className="font-mono text-sm font-semibold tabular-nums text-ink">
            {formatTaka(listing.price)}
          </span>
          {listing.condition ? (
            <ConditionStamp condition={listing.condition} />
          ) : null}
          {listing.sellerRating > 0 ? (
            <span className="ml-auto flex items-center gap-1 font-mono text-xs text-ink-700">
              <Star className="size-3 fill-brand-dark text-brand-dark" aria-hidden="true" />
              <span className="sr-only">Seller rating </span>
              {listing.sellerRating.toFixed(1)}
            </span>
          ) : null}
        </span>
      </span>
    </Link>
  );
}
