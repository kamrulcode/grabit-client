import { Suspense } from "react";
import type { Metadata } from "next";

import { MyReviews } from "@/components/reviews/my-reviews";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth-guard";
import { REVIEWS_PATH } from "@/lib/reviews";

export const metadata: Metadata = {
  title: "My reviews",
};

/** My Reviews — docs/05 §21. The API scopes the list to the token's user. */
export default async function BuyerReviewsPage({
  searchParams,
}: PageProps<"/dashboard/user/reviews">) {
  await requireRole("user", REVIEWS_PATH);
  const page = Math.max(1, Number.parseInt(String((await searchParams).page), 10) || 1);

  return (
    <Suspense
      key={page}
      fallback={
        <div role="status" aria-label="Loading reviews" className="flex flex-col gap-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      }
    >
      <MyReviews page={page} />
    </Suspense>
  );
}
