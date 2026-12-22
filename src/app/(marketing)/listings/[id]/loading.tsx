import { Skeleton } from "@/components/ui/skeleton";

/** Mirrors the page geometry so nothing jumps when the listing arrives. */
export default function ListingLoading() {
  return (
    <div role="status" className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-16">
      <span className="sr-only">Loading listing…</span>
      <div aria-hidden="true">
        <Skeleton className="h-5 w-64" />
        <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-7">
            <Skeleton className="aspect-[4/3] w-full rounded-lg" />
          </div>
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-9 w-full" />
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-11 w-40" />
            <Skeleton className="h-13 w-full" />
            <Skeleton className="h-52 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
