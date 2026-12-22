"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import { StarRating } from "@/components/shared/star-rating";
import { Button } from "@/components/ui/button";
import { reviewsService, type Testimonial } from "@/lib/api/services/reviews";

export const REVIEWS_PER_PAGE = 5;

/**
 * Page 1 arrives server-rendered; later pages are appended from the browser.
 * Paging through the URL instead would re-run the listing request and count a
 * new view every time.
 */
export function ReviewList({
  sellerId,
  initialReviews,
  totalPages,
}: {
  sellerId: string;
  initialReviews: Testimonial[];
  totalPages: number;
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function loadMore() {
    setLoading(true);
    setFailed(false);
    try {
      const next = await reviewsService.bySeller(
        sellerId,
        { page: page + 1, limit: REVIEWS_PER_PAGE },
        { anonymous: true },
      );
      // A review posted meanwhile shifts the pages, so drop repeats.
      setReviews((current) => [
        ...current,
        ...next.reviews.filter((r) => !current.some((c) => c.id === r.id)),
      ]);
      setPage(page + 1);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <ul className="divide-y divide-line">
        {reviews.map((review) => (
          <li key={review.id} className="py-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">{review.reviewerName}</p>
              <p className="text-xs text-ink-500">{review.postedAgo}</p>
            </div>
            <StarRating value={review.rating} className="mt-1.5" />
            <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-ink-700">{review.comment}</p>
          </li>
        ))}
      </ul>

      {failed ? (
        <p role="alert" className="mt-2 text-sm text-danger">
          We couldn&apos;t load more reviews.
        </p>
      ) : null}

      {page < totalPages ? (
        <Button type="button" variant="outline" onClick={() => void loadMore()} disabled={loading} className="mt-3">
          {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {failed ? "Try again" : "Show more reviews"}
        </Button>
      ) : null}
    </>
  );
}
