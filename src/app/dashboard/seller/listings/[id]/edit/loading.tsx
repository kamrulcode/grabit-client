import { Skeleton } from "@/components/ui/skeleton";

export default function EditListingLoading() {
  return (
    <div role="status" aria-label="Loading listing" className="flex max-w-3xl flex-col gap-5">
      <Skeleton className="h-16" />
      <Skeleton className="h-96" />
    </div>
  );
}
