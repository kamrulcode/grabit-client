import { ErrorState } from "@/components/feedback/error-state";
import { ListingForm } from "@/components/seller/listings/listing-form";
import { categoriesService, type SellerListing } from "@/lib/api";
import { loadSection } from "@/lib/dashboard/load";

/** Loads the categories the form cannot work without. */
export async function ListingFormSection({ listing }: { listing?: SellerListing }) {
  const categories = await loadSection(() =>
    categoriesService.list(
      { withCounts: false, limit: 100 },
      { anonymous: true, cache: "no-store" },
    ),
  );

  if (categories.status !== "ok") {
    return <ErrorState description="We couldn't load the categories. Please try again." />;
  }

  return (
    <>
      {categories.data.length === 0 ? (
        <p role="alert" className="mb-5 max-w-3xl rounded-md border border-danger/30 bg-danger-tint p-4 text-sm text-ink">
          No categories are available. Contact an admin.
        </p>
      ) : null}
      <ListingForm categories={categories.data} listing={listing} />
    </>
  );
}
