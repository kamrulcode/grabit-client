import { redirect } from "next/navigation";

/** Listing approval notifications link here; the editor shows the listing. */
export default async function SellerListingLinkPage({
  params,
}: PageProps<"/dashboard/seller/listings/[id]">) {
  redirect(`/dashboard/seller/listings/${encodeURIComponent((await params).id)}/edit`);
}
