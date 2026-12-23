import Image from "next/image";
import Link from "next/link";

import type { Conversation } from "@/lib/api";
import { formatTaka } from "@/lib/format";

const STATUS: Record<string, string> = {
  sold: "Sold",
  pending: "Under review",
  rejected: "No longer available",
};

/** What the conversation is about, kept in view above the messages. */
export function ListingContext({ conversation }: { conversation: Conversation }) {
  const { listing, aboutListing } = conversation;
  if (!aboutListing) return null;

  if (!listing) {
    return (
      <p className="border-b border-line bg-paper-200 px-4 py-2 text-sm text-ink-500">
        This listing is no longer available.
      </p>
    );
  }

  const viewable = listing.status === "approved" || listing.status === "sold";
  const note = STATUS[listing.status];

  return (
    <div className="flex items-center gap-3 border-b border-line bg-paper-200 px-4 py-2">
      <span className="relative size-12 shrink-0 overflow-hidden rounded-sm bg-paper">
        {listing.image ? (
          <Image src={listing.image} alt="" fill sizes="48px" className="object-cover" />
        ) : null}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{listing.title}</p>
        <p className="text-xs text-ink-500">
          <span className="font-mono font-semibold text-ink">{formatTaka(listing.price)}</span>
          {note ? ` · ${note}` : null}
        </p>
      </div>
      {viewable ? (
        <Link
          href={`/listings/${listing.id}`}
          className="shrink-0 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          View listing
        </Link>
      ) : null}
    </div>
  );
}
