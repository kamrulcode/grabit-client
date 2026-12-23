import Link from "next/link";

import { OrderThumbnail } from "@/components/orders/order-thumbnail";
import { DeleteListingButton } from "@/components/seller/listings/delete-listing-button";
import { ListingStatusBadge } from "@/components/seller/listings/listing-status-badge";
import { buttonVariants } from "@/components/ui/button";
import type { SellerListing } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/format";
import { SELLER_LISTINGS_PATH } from "@/lib/seller/listing-filters";

function Title({ listing }: { listing: SellerListing }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <OrderThumbnail image={listing.images[0] ?? null} />
      <div className="min-w-0">
        <p className="line-clamp-2 break-words font-medium text-ink">{listing.title}</p>
        <p className="text-xs text-ink-500">
          {listing.categoryName ?? "No category"}
        </p>
        {listing.status === "rejected" && listing.rejectionReason ? (
          <p className="mt-1 text-xs text-danger">
            Reason: {listing.rejectionReason}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function Actions({ listing }: { listing: SellerListing }) {
  const outline = buttonVariants({ variant: "outline", size: "sm" });

  return (
    <>
      {/* Only a live listing has a public page. */}
      {listing.status === "approved" ? (
        <Link href={`/listings/${listing.id}`} className={outline} aria-label={`View ${listing.title}`}>
          View
        </Link>
      ) : null}
      {listing.status !== "sold" ? (
        <Link
          href={`${SELLER_LISTINGS_PATH}/${listing.id}/edit`}
          className={outline}
          aria-label={`Edit ${listing.title}`}
        >
          Edit
        </Link>
      ) : null}
      <DeleteListingButton listingId={listing.id} title={listing.title} />
    </>
  );
}

/** Cards on phones, a table from `md` (docs/05 §27). */
export function ListingTable({ listings }: { listings: SellerListing[] }) {
  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {listings.map((listing) => (
          <li key={listing.id} className="rounded-md border border-line bg-surface p-4">
            <Title listing={listing} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <ListingStatusBadge status={listing.status} />
              <span className="font-mono font-semibold text-ink">{formatTaka(listing.price)}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Actions listing={listing} />
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-md border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper-200 text-xs text-ink-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Listing</th>
              <th scope="col" className="px-4 py-3 font-semibold">Price</th>
              <th scope="col" className="px-4 py-3 font-semibold">Status</th>
              <th scope="col" className="hidden px-4 py-3 font-semibold xl:table-cell">Views</th>
              <th scope="col" className="hidden px-4 py-3 font-semibold xl:table-cell">Created</th>
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {listings.map((listing) => (
              <tr key={listing.id}>
                <td className="w-full min-w-56 max-w-0 px-4 py-3">
                  <Title listing={listing} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-ink">
                  {formatTaka(listing.price)}
                </td>
                <td className="px-4 py-3">
                  <ListingStatusBadge status={listing.status} />
                </td>
                <td className="hidden px-4 py-3 font-mono text-ink-700 xl:table-cell">
                  {listing.views}
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-ink-700 xl:table-cell">
                  {formatDate(listing.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col items-end gap-2">
                    <Actions listing={listing} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
