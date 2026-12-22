import type { OrderDetail, OrderStatus, TimelineKey } from "@/lib/api/services/orders";

export interface TimelineStep {
  label: string;
  /** ISO timestamp when the server recorded one. */
  at: string | null;
  done: boolean;
  /** The order ended here: cancelled or refunded. */
  closed?: boolean;
}

/** How far a live order has got, from its status alone. */
const REACHED: Partial<Record<OrderStatus, number>> = {
  pending: 0,
  confirmed: 2,
  shipped: 3,
  delivered: 4,
};

const STEPS: Array<{ label: string; key: TimelineKey }> = [
  { label: "Order placed", key: "placedAt" },
  { label: "Payment received", key: "paidAt" },
  { label: "Confirmed", key: "confirmedAt" },
  { label: "Shipped", key: "shippedAt" },
  { label: "Delivered", key: "deliveredAt" },
];

/**
 * Placed → Paid → Confirmed → Shipped → Delivered. Timestamps are only ever
 * the server's. A cancelled or refunded order keeps the steps it did reach and
 * ends with the closing one.
 */
export function buildTimeline(
  order: Pick<OrderDetail, "status" | "paymentStatus" | "createdAt" | "timeline">,
): TimelineStep[] {
  const reached = REACHED[order.status];
  const closed = reached === undefined;

  const steps: TimelineStep[] = STEPS.map(({ label, key }, index) => {
    const at =
      order.timeline[key] ?? (key === "placedAt" ? order.createdAt : null);
    const implied =
      (!closed && index <= reached) ||
      (key === "paidAt" && order.paymentStatus === "paid");

    return { label, at: at || null, done: Boolean(at) || implied };
  });

  if (!closed) return steps;

  const refunded = order.status === "refunded";
  return [
    ...steps.filter((step) => step.done),
    {
      label: refunded ? "Refunded" : "Cancelled",
      at: order.timeline[refunded ? "refundedAt" : "cancelledAt"] ?? null,
      done: true,
      closed: true,
    },
  ];
}
