import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { Megaphone } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { PromoteButton } from "@/components/seller/promotions/promote-button";
import { Pagination } from "@/components/shared/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { listingsService, promotionsService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import { formatDate, formatTaka } from "@/lib/format";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Promotions",
};

const PATH = "/dashboard/seller/promotions";
const PAGE_SIZE = 8;
const HISTORY = 50;

const STATUS = {
  paid: { label: "Paid", tone: "bg-success-tint text-success" },
  pending: { label: "Not completed", tone: "bg-warning-tint text-warning" },
  failed: { label: "Failed", tone: "bg-danger-tint text-danger" },
} as const;

async function Promotions({ page }: { page: number }) {
  const options = await apiSessionOptions();
  const [listings, history] = await Promise.all([
    loadSection(() => listingsService.mine({ status: "approved", page, limit: PAGE_SIZE }, options)),
    loadSection(() => promotionsService.mine(HISTORY, options)),
  ]);

  if (listings.status !== "ok") {
    return <SectionProblem status={listings.status} icon={Megaphone} what="listings" />;
  }

  // Paid plans still running; an admin can also feature a listing with no end.
  const until = new Map<string, string>();
  if (history.status === "ok") {
    const now = new Date().toISOString();
    for (const item of history.data) {
      if (item.featuredUntil && item.featuredUntil > now) {
        until.set(item.listingId, item.featuredUntil);
      }
    }
  }

  return (
    <div className="space-y-10">
      <section aria-labelledby="eligible">
        <h2 id="eligible" className="font-display text-xl font-bold text-ink">
          Eligible listings
        </h2>
        <p className="mt-1 text-sm text-ink-500">Only approved listings can be promoted.</p>

        {listings.data.listings.length === 0 ? (
          <EmptyState
            className="mt-4"
            icon={Megaphone}
            title={page > 1 ? "Nothing on this page" : "No listings to promote"}
            description="A listing can be promoted once an admin has approved it."
            action={
              page > 1
                ? { label: "Back to page 1", href: PATH }
                : { label: "My listings", href: "/dashboard/seller/listings" }
            }
          />
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-md border border-line bg-surface">
            {listings.data.listings.map((listing) => {
              const ends = until.get(listing.id);
              return (
                <li key={listing.id} className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-sm bg-paper-200">
                    {listing.images[0] ? (
                      <Image src={listing.images[0]} alt="" fill sizes="56px" className="object-cover" />
                    ) : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{listing.title}</p>
                    <p className="font-mono text-sm text-ink-700">{formatTaka(listing.price)}</p>
                    {listing.isFeatured ? (
                      <p className="text-xs font-semibold text-success">
                        {ends ? `Featured until ${formatDate(ends)}` : "Featured"}
                      </p>
                    ) : null}
                  </div>
                  {listing.isFeatured && !ends ? null : (
                    <PromoteButton listingId={listing.id} title={listing.title} extend={Boolean(ends)} />
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {listings.data.totalPages > 1 ? (
          <Pagination
            label="Eligible listings pages"
            className="mt-4 pt-4"
            page={page}
            limit={PAGE_SIZE}
            total={listings.data.total}
            totalPages={listings.data.totalPages}
            hrefFor={(next) => (next > 1 ? `${PATH}?page=${next}` : PATH)}
          />
        ) : null}
      </section>

      <section aria-labelledby="history">
        <h2 id="history" className="font-display text-xl font-bold text-ink">
          Promotion history
        </h2>
        {history.status !== "ok" ? (
          <div className="mt-4">
            <SectionProblem status={history.status} icon={Megaphone} what="promotions" />
          </div>
        ) : history.data.length === 0 ? (
          <p className="mt-2 text-sm text-ink-500">You haven&apos;t promoted a listing yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-md border border-line bg-surface">
            {history.data.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-3 sm:p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-ink-500">
                    {item.days} days · {formatDate(item.createdAt)}
                    {item.status === "paid" && item.expiresAt
                      ? ` · runs to ${formatDate(item.expiresAt)}`
                      : null}
                  </p>
                </div>
                <span className="font-mono text-sm text-ink">{formatTaka(item.amount)}</span>
                <span className={cn("rounded-sm px-2 py-1 text-xs font-semibold", STATUS[item.status].tone)}>
                  {STATUS[item.status].label}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Feature an approved listing on the home page by paying for a plan. */
export default async function PromotionsPage({
  searchParams,
}: PageProps<"/dashboard/seller/promotions">) {
  await requireRole("seller", PATH);
  const page = Math.max(1, Math.trunc(Number((await searchParams).page)) || 1);

  return (
    <Suspense
      key={page}
      fallback={
        <div role="status" aria-label="Loading promotions" className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      }
    >
      <Promotions page={page} />
    </Suspense>
  );
}
