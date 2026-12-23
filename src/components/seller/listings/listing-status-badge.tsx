import { StatusBadge } from "@/components/shared/status-badge";
import type { ListingStatus } from "@/types";

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  return (
    <StatusBadge
      status={status}
      label={status === "pending" ? "Pending approval" : undefined}
    />
  );
}
