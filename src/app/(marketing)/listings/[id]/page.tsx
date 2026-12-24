import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { ErrorState } from "@/components/feedback/error-state";
import { ImageGallery } from "@/components/listing-detail/image-gallery";
import { PurchaseCta } from "@/components/listing-detail/purchase-cta";
import { RelatedListings } from "@/components/listing-detail/related-listings";
import { ReviewSection, ReviewSectionFallback } from "@/components/listing-detail/review-section";
import { SellerCard } from "@/components/listing-detail/seller-card";
import { Reveal } from "@/components/motion/reveal";
import { StickyGrabBar } from "@/components/listing-detail/sticky-grab-bar";
import { ConditionStamp } from "@/components/shared/condition-stamp";
import { MessageSellerButton } from "@/components/messaging/message-seller-button";
import { GrabTag } from "@/components/shared/grab-tag";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { ApiError, listingsService } from "@/lib/api";
import { getSessionUser } from "@/lib/auth-guard";
import { formatDate } from "@/lib/format";
import { isPlausibleListingId, isPubliclyVisible, purchaseState } from "@/lib/listing-detail";
import { CONDITION_LABELS } from "@/lib/listing-filters";

import type { ListingDetail } from "@/types";

type Props = { params: Promise<{ id: string }> };

type Lookup =
  | { status: "ok"; listing: ListingDetail }
  | { status: "missing" }
  | { status: "error" };

/**
 * One request per page view, shared by `generateMetadata` and the page. The
 * API counts a view on every call, so it is neither repeated nor cached.
 */
const lookupListing = cache(async (id: string): Promise<Lookup> => {
  if (!isPlausibleListingId(id)) return { status: "missing" };

  try {
    const listing = await listingsService.get(id, { cache: "no-store", anonymous: true });
    return isPubliclyVisible(listing.status)
      ? { status: "ok", listing }
      : { status: "missing" };
  } catch (error) {
    // 400 is a malformed id, which to a visitor is the same as not found.
    if (error instanceof ApiError && (error.isNotFound || error.status === 400)) {
      return { status: "missing" };
    }
    return { status: "error" };
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await lookupListing((await params).id);

  if (result.status === "missing") return { title: "Listing unavailable" };
  if (result.status === "error") return { title: "Listing" };

  const { listing } = result;
  const description = listing.description.slice(0, 160);

  return {
    title: listing.title,
    description,
    openGraph: {
      title: listing.title,
      description,
      images: listing.image ? [{ url: listing.image }] : undefined,
    },
  };
}

export default async function ListingPage({ params }: Props) {
  const result = await lookupListing((await params).id);

  if (result.status === "missing") notFound();

  if (result.status === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="We couldn't load this listing"
          description="The marketplace is not responding right now. Please try again in a moment."
          showHomeLink
        />
      </div>
    );
  }

  const { listing } = result;
  // A session lookup failure must not take the public page down with it.
  const viewer = await getSessionUser().catch(() => null);
  const state = purchaseState(listing, viewer);

  const specs = [
    ["Condition", CONDITION_LABELS[listing.condition]],
    ["Category", listing.category.name],
    ["Location", listing.location],
    ["Listed on", formatDate(listing.createdAt)],
    ["Views", listing.views.toLocaleString("en-BD")],
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-16">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-ink-500">
          <li><Link href="/" className="hover:text-ink">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/listings" className="hover:text-ink">Browse</Link></li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={`/listings?category=${encodeURIComponent(listing.categoryId)}`} className="hover:text-ink">
              {listing.category.name}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="max-w-[16rem] truncate text-ink">{listing.title}</li>
        </ol>
      </nav>

      {/* DOM order is the mobile order: photos, buy box, then the details. */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-x-10">
        <div className="min-w-0 lg:col-span-7">
          <ImageGallery key={listing.id} images={listing.images} alt={listing.imageAlt}>
            <ConditionStamp condition={listing.condition} />
          </ImageGallery>
        </div>

        <aside className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
          <div className="grid gap-6 md:grid-cols-2 lg:sticky lg:top-24 lg:block lg:space-y-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-balance text-ink">{listing.title}</h1>
              <p className="mt-2 text-sm text-ink-500">
                {listing.category.name} · {listing.location} · Posted {listing.postedAgo} ·{" "}
                {listing.views.toLocaleString("en-BD")} views
              </p>
              <div id="listing-price" className="mt-5 space-y-4">
                <GrabTag price={listing.price} size="lg" />
                <PurchaseCta state={state} />
                {state.kind === "own" || viewer?.role === "admin" ? null : (
                  <MessageSellerButton listingId={listing.id} role={viewer?.role ?? null} />
                )}
                {state.kind === "own" ? null : (
                  <WishlistButton listingId={listing.id} title={listing.title} labelled />
                )}
              </div>
              <p className="mt-4 flex gap-2 text-xs leading-relaxed text-ink-500">
                <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                Check the photos and condition carefully. Never send money to a seller outside Grabit.
              </p>
            </div>
            <SellerCard listing={listing} />
          </div>
        </aside>

        <div className="min-w-0 space-y-10 lg:col-span-7">
          <Reveal as="section" aria-labelledby="description-heading">
            <h2 id="description-heading" className="font-display text-2xl font-bold text-ink">Description</h2>
            <p className="mt-3 max-w-[68ch] whitespace-pre-line leading-relaxed text-ink-700">
              {listing.description}
            </p>
          </Reveal>

          <Reveal as="section" aria-labelledby="details-heading">
            <h2 id="details-heading" className="font-display text-2xl font-bold text-ink">Details</h2>
            <dl className="mt-3 divide-y divide-line rounded-md border border-line bg-surface">
              {specs.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 px-5 py-3 text-sm">
                  <dt className="text-ink-500">{label}</dt>
                  <dd className="text-right font-medium text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Suspense fallback={<ReviewSectionFallback />}>
            <ReviewSection seller={listing.seller} />
          </Suspense>
        </div>
      </div>

      <Suspense fallback={null}>
        <RelatedListings categoryId={listing.categoryId} listingId={listing.id} />
      </Suspense>

      <StickyGrabBar watchId="listing-price">
        <GrabTag price={listing.price} />
        <div className="min-w-0 flex-1">
          <PurchaseCta state={state} />
        </div>
      </StickyGrabBar>
    </div>
  );
}
