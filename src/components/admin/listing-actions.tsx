import { AdminAction } from "@/components/admin/admin-action";
import type { AdminListing } from "@/lib/api";

/** What the API allows from each state: review pending, feature live ones. */
export function ListingActions({
  listing,
  afterRemove,
}: {
  listing: AdminListing;
  afterRemove?: string;
}) {
  if (listing.isDeleted) {
    return <span className="text-xs text-ink-500">Removed</span>;
  }
  const props = { id: listing.id, name: listing.title };

  return (
    <>
      {listing.status === "pending" ? (
        <>
          <AdminAction kind="approveListing" {...props} />
          <AdminAction kind="rejectListing" {...props} />
        </>
      ) : null}
      {listing.status === "approved" ? (
        <AdminAction
          key={String(listing.isFeatured)}
          kind={listing.isFeatured ? "unfeatureListing" : "featureListing"}
          {...props}
        />
      ) : null}
      <AdminAction kind="deleteListing" {...props} afterHref={afterRemove} />
    </>
  );
}
