import { ErrorState } from "@/components/feedback/error-state";
import { ReviewList } from "@/components/listing-detail/review-list";
import { TrustMeter } from "@/components/listing-detail/trust-meter";
import { Skeleton } from "@/components/ui/skeleton";
import { reviewsService, type ReviewSummaryData } from "@/lib/api";
import { REVIEWS_PER_PAGE } from "@/lib/api/services/reviews";

import type { SellerSummary } from "@/types";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section aria-labelledby="reviews-heading">
      <h2 id="reviews-heading" className="font-display text-2xl font-bold text-ink">
        Seller reviews
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function ReviewSectionFallback() {
  return (
    <Shell>
      <div aria-hidden="true" className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    </Shell>
  );
}

function Distribution({ summary }: { summary: ReviewSummaryData }) {
  return (
    <ul className="mt-3 max-w-sm space-y-1">
      {([5, 4, 3, 2, 1] as const).map((stars) => {
        const count = summary.distribution[stars];
        const percent = summary.count ? Math.round((count / summary.count) * 100) : 0;
        return (
          <li key={stars} className="flex items-center gap-3 text-xs text-ink-500">
            <span className="w-10">{stars} star</span>
            <span className="h-2 flex-1 overflow-hidden rounded-sm bg-line">
              <span className="block h-full bg-primary" style={{ width: `${percent}%` }} />
            </span>
            <span className="w-8 text-right font-mono tabular-nums">{count}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Loaded separately so a reviews outage never hides the listing itself. */
export async function ReviewSection({ seller }: { seller: SellerSummary }) {
  let data: Awaited<ReturnType<typeof reviewsService.bySeller>>;

  try {
    data = await reviewsService.bySeller(
      seller.id,
      { page: 1, limit: REVIEWS_PER_PAGE },
      { next: { revalidate: 60 }, anonymous: true },
    );
  } catch (error) {
    console.error("[grabit] reviews request failed:", error);
    return (
      <Shell>
        <ErrorState title="We couldn't load the reviews" description="The rest of this listing is up to date." />
      </Shell>
    );
  }

  if (data.reviews.length === 0) {
    return (
      <Shell>
        <p className="rounded-md border border-line bg-surface p-5 text-sm text-ink-500">
          No reviews yet for this seller.
        </p>
      </Shell>
    );
  }

  const { summary } = data;

  return (
    <Shell>
      <TrustMeter average={summary?.average ?? seller.ratingAvg} count={summary?.count ?? seller.ratingCount} />
      {summary ? <Distribution summary={summary} /> : null}
      <ReviewList sellerId={seller.id} initialReviews={data.reviews} totalPages={data.totalPages} />
    </Shell>
  );
}
