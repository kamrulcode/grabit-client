import { ConfirmDeliveryButton } from "@/components/orders/confirm-delivery-button";
import { ReceiptButton } from "@/components/orders/receipt-button";
import { WriteReviewButton } from "@/components/orders/write-review-button";
import type { Order } from "@/lib/api";

/** The buyer's next steps for one order (docs/05 §19). */
export function OrderActions({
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
      {order.canConfirmDelivery ? <ConfirmDeliveryButton {...shared} /> : null}
      {order.canReview ? <WriteReviewButton {...shared} /> : null}
      {order.reviewed ? (
        <span className="rounded-sm bg-paper-200 px-2 py-1 text-xs font-semibold text-ink-700">
          Reviewed
        </span>
      ) : null}
      {order.paymentStatus === "paid" ? <ReceiptButton {...shared} /> : null}
    </>
  );
}
