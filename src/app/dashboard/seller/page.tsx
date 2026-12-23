import type { Metadata } from "next";
import Link from "next/link";

import { AccountSummary } from "@/components/dashboard/account-summary";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth-guard";
import { SALES_PATH } from "@/lib/orders/filters";
import { SELLER_LISTINGS_PATH } from "@/lib/seller/listing-filters";

export const metadata: Metadata = {
  title: "Seller dashboard",
};

/**
 * Seller dashboard — reached only by an **approved** seller. The layout above
 * handles the role check and renders the status gate for everyone else, so by
 * the time this page runs the account is cleared to sell.
 */
export default async function SellerDashboardPage() {
  const user = await requireRole("seller", "/dashboard/seller");

  return (
    <>
      <AccountSummary
        user={user}
        heading={`Welcome, ${user.name.split(/\s+/)[0] || "there"}`}
        description="Manage what you're selling."
      />

      <p className="mt-10 rounded-md border border-line bg-paper-200 p-5 text-sm text-ink-700">
        Profile settings and sales charts are not built yet.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href={`${SELLER_LISTINGS_PATH}/create`} className={buttonVariants()}>
          Create listing
        </Link>
        <Link href={SELLER_LISTINGS_PATH} className={buttonVariants({ variant: "outline" })}>
          My listings
        </Link>
        <Link href={SALES_PATH} className={buttonVariants({ variant: "outline" })}>
          My sales
        </Link>
      </div>
    </>
  );
}
