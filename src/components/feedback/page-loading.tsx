import { Skeleton } from "@/components/ui/skeleton";

/** A route's placeholder while its page is read (a `loading.tsx`). */
export function PageLoading() {
  return (
    <div role="status" aria-label="Loading page" className="space-y-4">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
      <Skeleton className="h-24" />
    </div>
  );
}
