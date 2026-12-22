import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";

import { BuyerStats } from "@/components/dashboard/buyer-stats";
import { ProfileCard } from "@/components/dashboard/profile-card";
import { RecentOrders } from "@/components/dashboard/recent-orders";
import { RecentReviews } from "@/components/dashboard/recent-reviews";
import { Skeleton } from "@/components/ui/skeleton";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Buyer dashboard",
};

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-display text-lg font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Loading({ className, count = 1 }: { className: string; count?: number }) {
  return (
    <div role="status" aria-label="Loading" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className={className} />
      ))}
    </div>
  );
}

/** Buyer overview — `role = user` only (docs/05 §18). */
export default async function BuyerDashboardPage() {
  const user = await requireRole("user", "/dashboard/user");

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      <Suspense fallback={<Loading className="col-span-full h-26" />}>
        <ProfileCard user={user} />
      </Suspense>

      <section aria-label="Summary">
        <Suspense fallback={<Loading className="h-32" count={4} />}>
          <BuyerStats />
        </Suspense>
      </section>

      <Panel title="Recent orders">
        <Suspense fallback={<Loading className="col-span-full h-64" />}>
          <RecentOrders />
        </Suspense>
      </Panel>

      <Panel title="Recent reviews">
        <Suspense fallback={<Loading className="col-span-full h-32" />}>
          <RecentReviews />
        </Suspense>
      </Panel>
    </div>
  );
}
