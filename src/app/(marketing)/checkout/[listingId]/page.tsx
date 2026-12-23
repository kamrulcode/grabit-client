import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

import { StatusPanel } from "@/components/feedback/status-panel";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Checkout",
};

/** Stands in until checkout is built, so "Grab it" doesn't lead to a 404. */
export default async function CheckoutPage({ params }: PageProps<"/checkout/[listingId]">) {
  const { listingId } = await params;

  return (
    <StatusPanel
      icon={ShoppingBag}
      tone="info"
      title="Checkout isn't available yet"
      description="Buying online is still being built. Nothing has been ordered or charged."
      actions={
        <>
          <Link href={`/listings/${encodeURIComponent(listingId)}`} className={buttonVariants()}>
            Back to the listing
          </Link>
          <Link href="/listings" className={buttonVariants({ variant: "outline" })}>
            Browse listings
          </Link>
        </>
      }
    />
  );
}
