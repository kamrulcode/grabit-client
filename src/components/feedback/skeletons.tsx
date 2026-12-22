import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Loading placeholders (docs/04 §6.7).
 *
 * Each one mirrors the geometry of the component it stands in for — same
 * aspect box, same line count, same padding — so the layout does not jump
 * when real content arrives.
 */

/** Matches `ListingCard`: 4:3 media box, two-line title, pinned footer. */
export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-3 h-5 w-full" />
        <Skeleton className="mt-1.5 h-5 w-3/4" />
        <Skeleton className="mt-3 h-4 w-full" />
        <Skeleton className="mt-1.5 h-4 w-2/3" />

        <div className="mt-4 space-y-2">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-4 w-2/3" />
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-3 w-16" />
        </div>
      </div>
    </div>
  );
}

export function ListingGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul
      aria-hidden="true"
      className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="h-full">
          <ListingCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

/** Matches the category card: round icon, title, description, count. */
export function CategoryCardSkeleton() {
  return (
    <div className="flex h-full flex-col rounded-md border border-line bg-surface p-5 sm:p-6">
      <Skeleton className="size-11 rounded-full" />
      <Skeleton className="mt-4 h-6 w-28" />
      <Skeleton className="mt-2 h-4 w-full" />
      <Skeleton className="mt-auto h-3 w-24 pt-4" />
    </div>
  );
}

export function CategoryGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul
      aria-hidden="true"
      className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6"
    >
      {Array.from({ length: count }, (_, i) => (
        <li key={i}>
          <CategoryCardSkeleton />
        </li>
      ))}
    </ul>
  );
}

export function TestimonialCardSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-full flex-col rounded-md border border-line bg-surface p-6",
        className,
      )}
    >
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-4 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-2/3" />
      <div className="mt-auto flex items-center gap-3 pt-6">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex-1">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="mt-1.5 h-3 w-20" />
        </div>
      </div>
    </div>
  );
}
