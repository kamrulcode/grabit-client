import type { OrderStatus, PaymentStatus } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ListingStatus } from "@/types";

const TONE = {
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  info: "bg-info-tint text-info",
  danger: "bg-danger-tint text-danger",
  neutral: "bg-paper-200 text-ink-700",
} as const;

const STATUS_TONE: Record<
  OrderStatus | PaymentStatus | ListingStatus,
  keyof typeof TONE
> = {
  approved: "success",
  rejected: "danger",
  sold: "neutral",
  pending: "warning",
  confirmed: "info",
  shipped: "info",
  delivered: "success",
  cancelled: "danger",
  refunded: "neutral",
  unpaid: "warning",
  paid: "success",
  failed: "danger",
};

/** Order, payment and listing states. Colour is backed by the word itself. */
export function StatusBadge({
  status,
  label,
}: {
  status: OrderStatus | PaymentStatus | ListingStatus;
  /** When the raw status is not the clearest wording. */
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex whitespace-nowrap rounded-sm px-2 py-0.5 text-xs font-semibold capitalize",
        TONE[STATUS_TONE[status] ?? "neutral"],
      )}
    >
      {label ?? status}
    </span>
  );
}
