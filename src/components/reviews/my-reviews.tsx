import Link from "next/link";
import { MessageSquare } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { OrderThumbnail } from "@/components/orders/order-thumbnail";
import { WriteReviewButton } from "@/components/orders/write-review-button";
import { ReviewActions } from "@/components/reviews/review-actions";
import { Pagination } from "@/components/shared/pagination";
import { StarRating } from "@/components/shared/star-rating";
import { ordersService, reviewsService } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import { formatDate, formatTaka } from "@/lib/format";
import { isReviewEditable, REVIEWS_PATH } from "@/lib/reviews";

const PAGE_SIZE = 6;
const PENDING_LIMIT = 6;

/**
 * My Reviews (docs/05 §21): the delivered orders still waiting for a review,
 * then everything already written.
 */
export async function MyReviews({ page }: { page: number }) {
  const options = await apiSessionOptions();
  const [written, pending] = await Promise.all([
    loadSection(() => reviewsService.minePage(page, PAGE_SIZE, options)),
    loadSection(() =>
      ordersService.mine(
        { status: "delivered", hasReview: false, limit: PENDING_LIMIT },
        options,
      ),
    ),
  ]);

  if (written.status !== "ok") {
    return <SectionProblem status={written.status} icon={MessageSquare} what="reviews" />;
  }

  const { reviews, total, totalPages } = written.data;
  const waiting =
    pending.status === "ok" && page === 1
      ? pending.data.orders.filter((order) => order.canReview)
      : [];

  if (total === 0 && waiting.length === 0 && pending.status === "ok") {
    return (
      <EmptyState
        icon={MessageSquare}
        title="You haven't reviewed anything yet"
        description="Once an order is delivered you can rate it here."
        action={{ label: "View my orders", href: "/dashboard/user/orders" }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {pending.status !== "ok" ? (
        <p role="alert" className="rounded-md border border-line bg-paper-200 p-4 text-sm text-ink-700">
          We couldn&apos;t check for orders waiting for a review. Refresh to try again.
        </p>
      ) : null}

      {waiting.length > 0 ? (
        <section aria-labelledby="pending-reviews">
          <h2 id="pending-reviews" className="mb-3 font-display text-lg font-bold text-ink">
            Waiting for your review
          </h2>
          <ul className="flex flex-col gap-3">
            {waiting.map((order) => (
              <li
                key={order.id}
                className="flex flex-wrap items-center gap-3 rounded-md border border-line bg-surface p-4"
              >
                <OrderThumbnail image={order.image} className="size-14" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{order.title}</p>
                  <p className="text-xs text-ink-500">
                    {formatTaka(order.amount)} · Ordered {formatDate(order.createdAt)}
                  </p>
                </div>
                <WriteReviewButton
                  orderId={order.id}
                  title={order.title}
                  className="w-full sm:w-auto"
                />
              </li>
            ))}
          </ul>
          {pending.status === "ok" && pending.data.total > waiting.length ? (
            <p className="mt-3 text-sm text-ink-500">
              <Link
                href="/dashboard/user/orders?status=delivered"
                className="font-medium text-primary underline underline-offset-4"
              >
                See all delivered orders
              </Link>
            </p>
          ) : null}
        </section>
      ) : null}

      {total > 0 ? (
        <section aria-labelledby="written-reviews">
          <h2 id="written-reviews" className="mb-3 font-display text-lg font-bold text-ink">
            Your reviews <span className="text-ink-500">({total})</span>
          </h2>

          {reviews.length === 0 ? (
            <EmptyState
              icon={MessageSquare}
              title="Nothing on this page"
              description="Your reviews start on the first page."
              action={{ label: "Back to the first page", href: REVIEWS_PATH }}
            />
          ) : (
            <>
              <ul className="flex flex-col gap-3">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-md border border-line bg-surface p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StarRating value={review.rating} />
                      <span className="text-xs text-ink-500">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-3 font-medium text-ink">{review.listingTitle}</h3>
                    <p className="text-xs text-ink-500">Sold by {review.sellerName}</p>
                    <p className="mt-2 whitespace-pre-line text-sm text-ink-700 wrap-break-word">
                      {review.comment}
                    </p>
                    <div className="mt-4">
                      <ReviewActions
                        reviewId={review.id}
                        title={review.listingTitle}
                        rating={review.rating}
                        comment={review.comment}
                        editable={isReviewEditable(review.createdAt)}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination
                label="Review pages"
                className="mt-6 pt-6"
                page={page}
                limit={PAGE_SIZE}
                total={total}
                totalPages={totalPages}
                hrefFor={(next) => (next > 1 ? `${REVIEWS_PATH}?page=${next}` : REVIEWS_PATH)}
              />
            </>
          )}
        </section>
      ) : null}
    </div>
  );
}
