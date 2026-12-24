import { Clock, Heart, ShoppingBag, Wallet } from "lucide-react";

import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/feedback/error-state";
import { analyticsService } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadProfile } from "@/lib/dashboard/buyer";
import { loadSection } from "@/lib/dashboard/load";
import { formatTaka } from "@/lib/format";

export async function BuyerStats() {
  const [stats, profile] = await Promise.all([
    loadSection(async () => analyticsService.buyer(await apiSessionOptions())),
    loadProfile(),
  ]);

  const figures = stats.status === "ok" ? stats.data : null;
  const wishlist = profile.status === "ok" ? profile.data.wishlistCount : null;
  const missing =
    stats.status === "unavailable" ? "Not available yet" : "Couldn't load";

  return (
    <>
      <dl className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard index={0}
          label="Total orders"
          icon={ShoppingBag}
          value={figures ? String(figures.totalOrders) : null}
          hint={figures ? "All orders placed" : missing}
        />
        <StatCard index={1}
          label="Pending orders"
          icon={Clock}
          value={figures ? String(figures.pendingOrders) : null}
          hint={figures ? "Waiting to be confirmed" : missing}
        />
        <StatCard index={2}
          label="Total spending"
          icon={Wallet}
          value={figures ? formatTaka(figures.totalSpent) : null}
          hint={figures ? "Paid orders only" : missing}
        />
        <StatCard index={3}
          label="Wishlist items"
          href="/dashboard/user/wishlist"
          icon={Heart}
          value={wishlist === null ? null : String(wishlist)}
          hint={wishlist === null ? "Couldn't load" : "Saved listings"}
        />
      </dl>

      {stats.status === "error" || profile.status === "error" ? (
        <ErrorState
          className="mt-4 py-6"
          description="Some of your figures couldn't be loaded. Please try again."
        />
      ) : null}
    </>
  );
}
