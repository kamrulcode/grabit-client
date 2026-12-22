import { ListingGridSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export default function CategoryLoading() {
  return (
    <div role="status" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <span className="sr-only">Loading category…</span>
      <div aria-hidden="true">
        <Skeleton className="h-[180px] w-full rounded-lg lg:h-[260px]" />
        <ListingGridSkeleton count={12} />
      </div>
    </div>
  );
}
