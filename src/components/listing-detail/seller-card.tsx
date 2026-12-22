import Link from "next/link";
import { BadgeCheck } from "lucide-react";

import { TrustMeter } from "@/components/listing-detail/trust-meter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { formatMonthYear } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { ListingDetail } from "@/types";

export function SellerCard({ listing }: { listing: ListingDetail }) {
  const { seller } = listing;
  const name = seller.businessName || seller.name;
  const since = listing.sellerSince ? formatMonthYear(listing.sellerSince) : "";
  const href = `/listings?sellerId=${encodeURIComponent(seller.id)}`;

  return (
    <section aria-label="Seller" className="rounded-md border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <Avatar className="size-12">
          {listing.sellerImage ? <AvatarImage src={listing.sellerImage} alt="" /> : null}
          <AvatarFallback className="bg-primary-tint text-sm font-semibold text-primary">
            {name.slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <Link href={href} className="block truncate font-display text-lg font-bold text-ink underline-offset-4 hover:underline">
            {name}
          </Link>
          {seller.isVerified ? (
            <span className="mt-0.5 inline-flex items-center gap-1 rounded-sm bg-primary-tint px-1.5 py-0.5 text-xs font-semibold text-primary">
              <BadgeCheck className="size-3.5" aria-hidden="true" />
              Verified seller
            </span>
          ) : (
            <span className="text-xs text-ink-500">Not verified</span>
          )}
        </div>
      </div>

      <div className="mt-4">
        <TrustMeter average={seller.ratingAvg} count={seller.ratingCount} />
      </div>

      {since ? <p className="mt-2 text-xs text-ink-500">Member since {since}</p> : null}

      <Link href={href} className={cn(buttonVariants({ variant: "outline" }), "mt-4 w-full")}>
        View all listings from this seller
      </Link>
    </section>
  );
}
