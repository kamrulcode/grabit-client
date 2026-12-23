import { AdminAction } from "@/components/admin/admin-action";
import type { Order } from "@/lib/api";
import { formatTaka } from "@/lib/format";

/** Refunds apply to paid orders; only unpaid, unfinished ones can be cancelled. */
export function OrderAdminActions({ order }: { order: Order }) {
  const name = `order …${order.id.slice(-6)}`;
  const closed = ["delivered", "cancelled", "refunded"].includes(order.status);

  if (order.paymentStatus === "paid" && order.status !== "refunded") {
    return (
      <AdminAction
        kind="refundOrder"
        id={order.id}
        name={name}
        note={`${formatTaka(order.amount)} · ${order.title}`}
      />
    );
  }

  return !closed && order.paymentStatus !== "refunded" ? (
    <AdminAction kind="cancelOrder" id={order.id} name={name} />
  ) : null;
}
