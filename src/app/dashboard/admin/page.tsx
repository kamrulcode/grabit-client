import type { Metadata } from "next";

import { AccountSummary } from "@/components/dashboard/account-summary";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Admin dashboard",
};

/** Admin dashboard — `role = admin` only (docs/05 §2.5). */
export default async function AdminDashboardPage() {
  const user = await requireRole("admin", "/dashboard/admin");

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <AccountSummary
        user={user}
        heading="Admin overview"
        description="Platform moderation and analytics will live here."
      />

      <p className="mt-10 rounded-md border border-line bg-paper-200 p-5 text-sm text-ink-700">
        Users, sellers, listings, categories, orders, transactions and reviews
        are specified in docs/05 §2.5 and arrive in Phase 3.
      </p>
    </div>
  );
}
