import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, Package, ShieldOff } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { StatusPanel } from "@/components/feedback/status-panel";
import { OrderAdminActions } from "@/components/admin/order-actions";
import { OrderActions } from "@/components/orders/order-actions";
import { SaleActions } from "@/components/orders/sale-actions";
import { OrderThumbnail } from "@/components/orders/order-thumbnail";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { StarRating } from "@/components/shared/star-rating";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { ordersService } from "@/lib/api";
import type { SessionUser } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { formatDate, formatTaka } from "@/lib/format";
import { orderFailure } from "@/lib/orders/outcome";
import { buildTimeline } from "@/lib/orders/timeline";
import { isSafePathSegment } from "@/lib/path";

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-md border border-line bg-surface p-4 sm:p-5">
      <h2 className="mb-3 font-display text-base font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

/** Rows with no value are left out rather than shown blank. */
function Facts({ rows }: { rows: Array<[string, ReactNode]> }) {
  return (
    <dl className="divide-y divide-line text-sm">
      {rows
        .filter(([, value]) => Boolean(value))
        .map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-ink-500">{label}</dt>
            <dd className="min-w-0 break-words text-right text-ink">{value}</dd>
          </div>
        ))}
    </dl>
  );
}

/**
 * One order, for its buyer, its seller or an admin (docs/05 §20, §30, §31,
 * §38). The API checks who may read it; `view` additionally checks a buyer or
 * seller is the right party, so buyer actions never show to the seller or the
 * reverse.
 */
export async function OrderDetails({
  id,
  user,
  view,
  backHref,
  backLabel,
}: {
  id: string;
  user: SessionUser;
  view: "buyer" | "seller" | "admin";
  backHref: string;
  backLabel: string;
}) {
  // The id goes into an API path, so it must not be able to change the path.
  if (!isSafePathSegment(id)) notFound();

  const back = (
    <Link
      href={backHref}
      className="inline-flex items-center gap-2 text-sm font-medium text-ink-700 hover:text-ink"
    >
      <ArrowLeft className="size-4" aria-hidden="true" />
      {backLabel}
    </Link>
  );
  const forbidden = (
    <StatusPanel
      icon={ShieldOff}
      tone="danger"
      eyebrow="403"
      title="You don't have access to this order"
      description="It belongs to another account."
      actions={
        <Link href={backHref} className={buttonVariants()}>
          Go back
        </Link>
      }
    />
  );

  let order;
  try {
    order = await ordersService.get(id, await apiSessionOptions());
  } catch (error) {
    const failure = orderFailure(error);
    if (failure === "missing") notFound();

    if (failure === "forbidden") return forbidden;

    if (failure === "error") console.error("[grabit] order request failed:", error);

    return (
      <div className="flex flex-col gap-4">
        {back}
        {failure === "unavailable" ? (
          <EmptyState
            icon={Package}
            title="Order details aren't available yet"
            description="The Grabit server doesn't provide single orders yet."
          />
        ) : (
          <ErrorState description="We couldn't load this order. Please try again." />
        )}
      </div>
    );
  }

  const selling = view === "seller";
  const admin = view === "admin";
  const party = selling ? order.sellerId : order.buyerId;
  // A seller's actions need proof of ownership; a buyer view only rejects a
  // known mismatch.
  if (!admin && (selling ? party !== user.id : party !== null && party !== user.id)) {
    return forbidden;
  }

  const { seller, buyer, payment, review } = order;
  // An unpaid order can be picked up again from its checkout.
  const resumeCheckout =
    !admin && !selling && order.status === "pending" && order.paymentStatus !== "paid"
      ? order.listingId
      : null;
  const hasActions = admin
    ? order.paymentStatus === "paid"
      ? order.status !== "refunded"
      : !["delivered", "cancelled", "refunded"].includes(order.status) &&
        order.paymentStatus !== "refunded"
    : selling
    ? order.canShip || order.canConfirmDelivery || order.status === "pending"
    : order.canConfirmDelivery || order.canReview || order.paymentStatus === "paid" || resumeCheckout !== null;

  return (
    <div className="flex flex-col gap-4">
      {back}

      <div className="flex flex-wrap items-center gap-2">
        <p className="mr-2 break-all font-mono text-sm text-ink">#{order.id}</p>
        <StatusBadge status={order.status} />
        <StatusBadge status={order.paymentStatus} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3 lg:items-start">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <Card title="Item">
            <div className="flex gap-4">
              <OrderThumbnail image={order.image} className="size-24" />
              <div className="min-w-0">
                <p className="font-medium text-ink">{order.title}</p>
                <p className="mt-1 text-sm capitalize text-ink-500">
                  {[order.condition?.replace("-", " "), order.category]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                <p className="mt-2 font-mono font-semibold text-ink">
                  1 × {formatTaka(order.amount)}
                </p>
                {order.listingId ? (
                  <Link
                    href={admin ? `/dashboard/admin/listings/${order.listingId}` : `/listings/${order.listingId}`}
                    className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
                  >
                    View listing
                  </Link>
                ) : null}
              </div>
            </div>
          </Card>

          {(selling || admin) && buyer ? (
            <Card title="Buyer">
              <p className="font-medium text-ink">{buyer.name}</p>
              {buyer.email ? (
                <a href={`mailto:${buyer.email}`} className="mt-1 block break-all text-sm text-primary hover:underline">
                  {buyer.email}
                </a>
              ) : null}
              {buyer.phone ? (
                <a href={`tel:${buyer.phone}`} className="mt-1 block text-sm text-primary hover:underline">
                  {buyer.phone}
                </a>
              ) : null}
            </Card>
          ) : null}

          {!selling && seller ? (
            <Card title="Seller">
              <p className="flex items-center gap-1.5 font-medium text-ink">
                {seller.name}
                {seller.isVerified ? (
                  <BadgeCheck className="size-4 text-success" role="img" aria-label="Verified seller" />
                ) : null}
              </p>
              <p className="mt-1 text-sm text-ink-500">
                {seller.ratingCount > 0
                  ? `${seller.ratingAvg.toFixed(1)} out of 5 from ${seller.ratingCount} reviews`
                  : "No reviews yet"}
              </p>
              {seller.phone ? (
                <a href={`tel:${seller.phone}`} className="mt-1 inline-block text-sm text-primary hover:underline">
                  {seller.phone}
                </a>
              ) : null}
            </Card>
          ) : null}

          <Card title="Shipping and delivery">
            {order.shipTo.length > 0 ? (
              <address className="text-sm not-italic text-ink-700">
                {order.shipTo.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </address>
            ) : (
              <p className="text-sm text-ink-500">No shipping address recorded.</p>
            )}
            <div className="mt-3">
              <Facts
                rows={[
                  ["Delivery note", order.deliveryNote],
                  ["Tracking", order.trackingNote],
                  ["Shipped on", order.timeline.shippedAt && formatDate(order.timeline.shippedAt)],
                  ["Delivered on", order.timeline.deliveredAt && formatDate(order.timeline.deliveredAt)],
                ]}
              />
            </div>
          </Card>

          <Card title="Order timeline">
            <OrderTimeline steps={buildTimeline(order)} />
            {order.closedReason ? (
              <p className="text-sm text-ink-700">Reason: {order.closedReason}</p>
            ) : null}
          </Card>

          {review ? (
            <Card title={selling || admin ? "Buyer's review" : "Your review"}>
              <StarRating value={review.rating} />
              <p className="mt-2 text-sm text-ink-700">{review.comment}</p>
            </Card>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:sticky lg:top-22">
          <Card title="Payment">
            <p className="font-mono text-2xl font-bold text-ink">
              {formatTaka(order.amount)}
            </p>
            <div className="mt-3">
              <Facts
                rows={[
                  ["Status", <StatusBadge key="s" status={order.paymentStatus} />],
                  ["Placed on", formatDate(order.createdAt)],
                  ["Method", payment?.method && <span className="uppercase">{payment.method}</span>],
                  ["Transaction ID", payment?.transactionId && <span className="font-mono">{payment.transactionId}</span>],
                  ["Amount charged", typeof payment?.amount === "number" ? formatTaka(payment.amount) : null],
                  ["Payment date", order.timeline.paidAt && formatDate(order.timeline.paidAt)],
                ]}
              />
            </div>
            {!payment ? (
              <p className="mt-2 text-sm text-ink-500">No payment recorded.</p>
            ) : null}
          </Card>

          {hasActions ? (
            <Card title="Actions">
              <div className="flex flex-col gap-2">
                {admin ? (
                  <OrderAdminActions order={order} />
                ) : selling ? (
                  <SaleActions order={order} buttonClassName="h-10 w-full" />
                ) : (
                  <>
                    {resumeCheckout ? (
                      <Link href={`/checkout/${resumeCheckout}`} className={buttonVariants({ className: "h-10 w-full" })}>
                        Complete payment
                      </Link>
                    ) : null}
                    <OrderActions order={order} buttonClassName="h-10 w-full" />
                  </>
                )}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
