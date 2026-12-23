import { ConfirmDeliveryButton } from "@/components/orders/confirm-delivery-button";
import { ShipOrderButton } from "@/components/orders/ship-order-button";
import type { Order } from "@/lib/api";

/**
 * The seller's next step (docs/05 §30). An unpaid order has none: it must not
 * be possible to ship it.
 */
export function SaleActions({
  order,
  buttonClassName,
}: {
  order: Order;
  buttonClassName?: string;
}) {
  const shared = {
    orderId: order.id,
    title: order.title,
    className: buttonClassName,
  };

  return (
    <>
      {order.canShip ? <ShipOrderButton {...shared} /> : null}
      {order.canConfirmDelivery ? (
        <ConfirmDeliveryButton {...shared} by="seller" />
      ) : null}
      {order.status === "pending" ? (
        <span className="text-xs text-ink-500">Awaiting payment</span>
      ) : null}
    </>
  );
}
