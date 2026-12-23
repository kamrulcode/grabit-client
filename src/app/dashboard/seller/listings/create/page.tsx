import { Suspense } from "react";
import type { Metadata } from "next";

import { ListingFormSection } from "@/components/seller/listings/form-section";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth-guard";
import { SELLER_LISTINGS_PATH } from "@/lib/seller/listing-filters";

export const metadata: Metadata = {
  title: "Create listing",
};

/** Create Listing — docs/05 §28. */
export default async function CreateListingPage() {
  await requireRole("seller", `${SELLER_LISTINGS_PATH}/create`);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-ink-500">
        Listings are reviewed by an admin before going live.
      </p>
      <Suspense fallback={<Skeleton className="h-96 max-w-3xl" />}>
        <ListingFormSection />
      </Suspense>
    </div>
  );
}
