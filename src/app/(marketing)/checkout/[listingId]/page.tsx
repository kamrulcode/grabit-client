import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PackageX, ShieldOff } from "lucide-react";

import { CheckoutForm } from "@/components/checkout/checkout-form";
import { ErrorState } from "@/components/feedback/error-state";
import { StatusPanel } from "@/components/feedback/status-panel";
import { ConditionStamp } from "@/components/shared/condition-stamp";
import { GrabTag } from "@/components/shared/grab-tag";
import { buttonVariants } from "@/components/ui/button";
import { ApiError, listingsService } from "@/lib/api";
import { requireSession } from "@/lib/auth-guard";
import { isPlausibleListingId, isPubliclyVisible, purchaseState } from "@/lib/listing-detail";

import type { ListingDetail } from "@/types";

export const metadata: Metadata = {
  title: "Checkout",
};

/** The listing is read afresh here; nothing is carried over from the last page. */
async function findListing(id: string): Promise<ListingDetail | "missing" | "error"> {
  try {
    const listing = await listingsService.get(id, { cache: "no-store", anonymous: true });
    return isPubliclyVisible(listing.status) ? listing : "missing";
  } catch (error) {
    if (error instanceof ApiError && (error.isNotFound || error.status === 400)) {
      return "missing";
    }
    console.error("[grabit] checkout listing request failed:", error);
    return "error";
  }
}

export default async function CheckoutPage({ params }: PageProps<"/checkout/[listingId]">) {
  const { listingId } = await params;
  if (!isPlausibleListingId(listingId)) notFound();

  const user = await requireSession(`/checkout/${listingId}`);
  const listing = await findListing(listingId);

  if (listing === "missing") notFound();
  if (listing === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="We couldn't open the checkout"
          description="The marketplace is not responding right now. Nothing has been ordered or charged."
          showHomeLink
        />
      </div>
    );
  }

  const state = purchaseState(listing, user);
  if (state.kind === "own") redirect("/unauthorized");

  if (state.kind === "sold" || state.kind === "blocked") {
    return (
      <StatusPanel
        icon={state.kind === "sold" ? PackageX : ShieldOff}
        tone="danger"
        title={state.kind === "sold" ? "This item has just been sold" : "You can't place this order"}
        description={state.kind === "sold" ? "Nothing has been ordered or charged." : state.reason}
        actions={
          <Link href="/listings" className={buttonVariants()}>
            Browse listings
          </Link>
        }
      />
    );
  }

  const seller = listing.seller.businessName ?? listing.seller.name;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <h1 className="font-display text-3xl font-bold text-ink">Checkout</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-10">
        <aside
          aria-label="Order summary"
          className="rounded-md border border-line bg-surface p-5 lg:sticky lg:top-24 lg:col-span-5 lg:col-start-8 lg:row-start-1"
        >
          <div className="flex gap-4">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-sm bg-paper-200">
              {listing.image ? (
                <Image src={listing.image} alt={listing.imageAlt} fill sizes="96px" className="object-cover" />
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 font-semibold text-ink">{listing.title}</p>
              <p className="mt-1 truncate text-sm text-ink-500">Sold by {seller}</p>
              <div className="mt-2">
                <ConditionStamp condition={listing.condition} />
              </div>
            </div>
          </div>
          <dl className="mt-5 flex items-center justify-between gap-4 border-t border-line pt-4">
            <dt className="text-sm text-ink-500">Total</dt>
            <dd>
              <GrabTag price={listing.price} />
            </dd>
          </dl>
          <Link href={`/listings/${listing.id}`} className="mt-4 inline-block text-sm font-medium text-primary hover:underline">
            Back to the listing
          </Link>
        </aside>

        <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <CheckoutForm listingId={listing.id} defaultName={user.name} />
        </div>
      </div>
    </div>
  );
}
