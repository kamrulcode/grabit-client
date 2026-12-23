import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldOff } from "lucide-react";

import { ErrorState } from "@/components/feedback/error-state";
import { StatusPanel } from "@/components/feedback/status-panel";
import { ListingFormSection } from "@/components/seller/listings/form-section";
import { ListingStatusBadge } from "@/components/seller/listings/listing-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { isApiError, listingsService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { isSafePathSegment } from "@/lib/path";
import { SELLER_LISTINGS_PATH } from "@/lib/seller/listing-filters";
import type { ListingStatus } from "@/types";

export const metadata: Metadata = {
  title: "Edit listing",
};

const NOTICE: Record<ListingStatus, string> = {
  pending: "Waiting for an admin to approve it. You can still make changes.",
  approved:
    "Saving a change takes this listing off Grabit until an admin approves it again. If it has orders, it stays live and its price and category can't change.",
  rejected: "Fix the problem and save to send it for approval again.",
  sold: "Sold listings can't be edited.",
};

/** Edit Listing — docs/05 §29. */
export default async function EditListingPage({
  params,
}: PageProps<"/dashboard/seller/listings/[id]/edit">) {
  const { id } = await params;
  const user = await requireRole("seller", `${SELLER_LISTINGS_PATH}/${id}/edit`);
  // The id goes into an API path, so it must not be able to change the path.
  if (!isSafePathSegment(id)) notFound();

  let listing;
  try {
    listing = await listingsService.getForEdit(id, await apiSessionOptions());
  } catch (error) {
    if (isApiError(error) && (error.status === 404 || error.status === 400)) notFound();
    console.error("[grabit] listing request failed:", error);
    return <ErrorState description="We couldn't load this listing. Please try again." />;
  }

  // The API shows an approved listing to anyone, so ownership is checked here
  // too. Saving is still refused by the API whatever this page does.
  if (listing.sellerId !== user.id) {
    return (
      <StatusPanel
        icon={ShieldOff}
        tone="danger"
        eyebrow="403"
        title="You can't edit this listing"
        description="It belongs to another seller."
        actions={
          <Link href={SELLER_LISTINGS_PATH} className={buttonVariants()}>
            Back to my listings
          </Link>
        }
      />
    );
  }
  if (listing.isDeleted) notFound();

  return (
    <div className="flex flex-col gap-5">
      <section
        aria-label="Listing status"
        className="max-w-3xl rounded-md border border-line bg-surface p-4"
      >
        <ListingStatusBadge status={listing.status} />
        <p className="mt-2 text-sm text-ink-700">{NOTICE[listing.status]}</p>
        {listing.status === "rejected" && listing.rejectionReason ? (
          <p className="mt-2 text-sm text-danger">Reason: {listing.rejectionReason}</p>
        ) : null}
      </section>

      {listing.status === "sold" ? (
        <Link href={SELLER_LISTINGS_PATH} className={buttonVariants({ className: "w-fit" })}>
          Back to my listings
        </Link>
      ) : (
        <ListingFormSection listing={listing} />
      )}
    </div>
  );
}
