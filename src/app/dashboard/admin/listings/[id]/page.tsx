import type { Metadata } from "next";
import Image from "next/image";

import { BackLink, Card, Facts, loadRecord } from "@/components/admin/detail";
import { ListingActions } from "@/components/admin/listing-actions";
import { StatusBadge } from "@/components/shared/status-badge";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate, formatTaka } from "@/lib/format";

export const metadata: Metadata = { title: "Review listing" };

export default async function AdminListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireRole("admin", `/dashboard/admin/listings/${id}`);
  const { record: listing, problem } = await loadRecord(id, (options) => adminService.listing(id, options));
  const back = <BackLink href="/dashboard/admin/listings">All listings</BackLink>;

  if (!listing) {
    return <div className="flex flex-col gap-4">{back}{problem}</div>;
  }

  return (
    <div className="flex flex-col gap-4">
      {back}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex flex-wrap items-center gap-3 font-display text-lg font-bold text-ink">
          {listing.title}
          <StatusBadge status={listing.status} />
        </h2>
        <div className="flex flex-wrap gap-2">
          <ListingActions listing={listing} afterRemove="/dashboard/admin/listings" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card title="Photos">
            {listing.images.length > 0 ? (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {listing.images.map((src, index) => (
                  <li key={src} className="relative aspect-square overflow-hidden rounded-md bg-paper-200">
                    <Image src={src} alt={`Photo ${index + 1} of ${listing.title}`} fill sizes="(min-width: 640px) 220px, 45vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-ink-500">No photos.</p>
            )}
          </Card>
          <Card title="Description">
            <p className="whitespace-pre-line break-words text-sm text-ink-700">{listing.description}</p>
          </Card>
        </div>

        <Card title="Details">
          <Facts
            rows={[
              ["Price", formatTaka(listing.price)],
              ["Seller", listing.sellerName],
              ["Category", listing.categoryName],
              ["Condition", <span key="c" className="capitalize">{listing.condition.replace("-", " ")}</span>],
              ["Location", listing.location],
              ["Featured", listing.isFeatured ? "Yes" : "No"],
              ["Views", listing.views],
              ["Listed", formatDate(listing.createdAt)],
              ["Rejection reason", listing.status === "rejected" ? listing.rejectionReason : null],
            ]}
          />
        </Card>
      </div>
    </div>
  );
}
