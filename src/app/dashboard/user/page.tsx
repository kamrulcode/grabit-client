import type { Metadata } from "next";
import Link from "next/link";

import { AccountSummary } from "@/components/dashboard/account-summary";
import { buttonVariants } from "@/components/ui/button";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Buyer dashboard",
};

/** Buyer dashboard — `role = user` only (docs/05 §2.3). */
export default async function BuyerDashboardPage() {
  const user = await requireRole("user", "/dashboard/user");

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <AccountSummary
        user={user}
        heading={`Welcome, ${user.name.split(/\s+/)[0] || "there"}`}
        description="Your orders, reviews and wishlist will live here."
      />

      <p className="mt-10 rounded-md border border-line bg-paper-200 p-5 text-sm text-ink-700">
        Orders, order details, reviews, wishlist and profile are specified in
        docs/05 §2.3 and arrive in Phase 3. This page exists so the buyer route
        guard has something to protect.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href="/listings" className={buttonVariants()}>
          Browse listings
        </Link>
        <Link
          href="/become-seller"
          className={buttonVariants({ variant: "outline" })}
        >
          Become a seller
        </Link>
      </div>
    </div>
  );
}
