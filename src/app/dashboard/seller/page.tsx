import type { Metadata } from "next";
import Link from "next/link";

import { AccountSummary } from "@/components/dashboard/account-summary";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth-guard";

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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <AccountSummary
        user={user}
        heading={`Welcome, ${user.name.split(/\s+/)[0] || "there"}`}
        description="Your listings, sales and purchases will live here."
      />

      <p className="mt-10 rounded-md border border-line bg-paper-200 p-5 text-sm text-ink-700">
        Listings, create/edit, sales, purchases and profile are specified in
        docs/05 §2.4 and arrive in Phase 3.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/listings" className={buttonVariants()}>
          Browse listings
        </Link>
      </div>
    </div>
  );
}
