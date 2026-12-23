import { Suspense } from "react";
import { Heart } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { WISHLIST_GRID, WishlistGrid } from "@/components/wishlist/wishlist-grid";
import { wishlistService } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";

async function Saved() {
  const result = await loadSection(async () =>
    wishlistService.list(await apiSessionOptions()),
  );

  if (result.status === "error") {
    return <ErrorState description="We couldn't load your wishlist. Please try again." />;
  }
  if (result.status === "unavailable") {
    return (
      <EmptyState
        icon={Heart}
        title="Not available yet"
        description="The Grabit server doesn't provide wishlists here yet."
      />
    );
  }
  return <WishlistGrid items={result.data} />;
}

/** The saved listings of whoever is signed in (docs/05 §22). */
export function WishlistView() {
  return (
    <Suspense
      fallback={
        <div role="status" aria-label="Loading your wishlist" className={WISHLIST_GRID}>
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-80" />
          ))}
        </div>
      }
    >
      <Saved />
    </Suspense>
  );
}
