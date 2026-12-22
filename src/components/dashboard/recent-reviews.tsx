import { MessageSquare } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { StarRating } from "@/components/shared/star-rating";
import { reviewsService } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import { formatDate } from "@/lib/format";

export async function RecentReviews() {
  const reviews = await loadSection(async () =>
    reviewsService.mine(3, await apiSessionOptions()),
  );

  if (reviews.status !== "ok") {
    return (
      <SectionProblem status={reviews.status} icon={MessageSquare} what="reviews" />
    );
  }

  if (reviews.data.length === 0) {
    return (
      <EmptyState
        icon={MessageSquare}
        title="No reviews yet"
        description="Reviews you write after a delivery will show up here."
      />
    );
  }

  return (
    <ul className="grid gap-3 sm:gap-4 xl:grid-cols-3">
      {reviews.data.map((review) => (
        <li key={review.id} className="rounded-md border border-line bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <StarRating value={review.rating} />
            <span className="text-xs text-ink-500">
              {formatDate(review.createdAt)}
            </span>
          </div>
          <p className="mt-3 line-clamp-2 font-medium text-ink">
            {review.listingTitle}
          </p>
          <p className="text-xs text-ink-500">Sold by {review.sellerName}</p>
          <p className="mt-2 text-sm text-ink-700">{review.comment}</p>
        </li>
      ))}
    </ul>
  );
}
