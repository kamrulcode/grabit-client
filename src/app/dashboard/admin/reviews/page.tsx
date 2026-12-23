import type { Metadata } from "next";
import Link from "next/link";

import { AdminAction } from "@/components/admin/admin-action";
import { AdminList } from "@/components/admin/admin-list";
import { FilterBar } from "@/components/admin/filter-bar";
import { StarRating } from "@/components/shared/star-rating";
import { ADMIN_PAGE_SIZE, parseFilters, type Params } from "@/lib/admin/filters";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Manage reviews" };

const PATH = "/dashboard/admin/reviews";

/** Manage Reviews — docs/05 §40. */
export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireRole("admin", PATH);
  const filters = parseFilters(await searchParams, {
    search: "text",
    rating: ["1", "2", "3", "4", "5"],
  });

  return (
    <div className="flex flex-col gap-5">
      <FilterBar
        basePath={PATH}
        filters={filters}
        fields={[
          { kind: "search", name: "search", label: "Reviewer, seller or comment" },
          {
            kind: "select",
            name: "rating",
            label: "Rating",
            any: "Any rating",
            options: ["5", "4", "3", "2", "1"].map((v) => ({ value: v, label: `${v} star${v === "1" ? "" : "s"}` })),
          },
        ]}
      />
      <AdminList
        noun="reviews"
        emptyTitle="No reviews yet"
        basePath={PATH}
        filters={filters}
        load={adminService.reviews}
        query={{ ...filters, limit: ADMIN_PAGE_SIZE }}
        header={({ total }) => (
          <p className="text-sm text-ink-500">
            <span className="font-mono text-ink">{total}</span> reviews
          </p>
        )}
        rowKey={(r) => r.id}
        columns={[
          {
            header: "Review",
            wide: true,
            cell: (r) => (
              <>
                <StarRating value={r.rating} />
                <p className="mt-1 max-w-md text-sm">{r.comment}</p>
              </>
            ),
          },
          { header: "Reviewer", cell: (r) => r.reviewerName },
          { header: "Seller", cell: (r) => r.sellerName },
          {
            header: "Listing",
            cell: (r) =>
              r.listingId ? (
                <Link href={`/dashboard/admin/listings/${r.listingId}`} className="text-primary hover:underline">{r.listingTitle}</Link>
              ) : (
                r.listingTitle
              ),
          },
          { header: "Date", cell: (r) => formatDate(r.createdAt) },
          {
            header: "Actions",
            wide: true,
            cell: (r) => (
              <div className="flex flex-wrap justify-end gap-2 xl:justify-start">
                <Link href={`/dashboard/admin/orders/${r.orderId}`} className="self-center text-sm font-medium text-primary hover:underline">
                  View order
                </Link>
                <AdminAction kind="deleteReview" id={r.id} name={r.reviewerName} />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
