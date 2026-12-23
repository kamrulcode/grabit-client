import Link from "next/link";
import { CheckCircle2, Clock, LogIn, XCircle, type LucideIcon } from "lucide-react";

import { ErrorState } from "@/components/feedback/error-state";
import { StatusPanel } from "@/components/feedback/status-panel";
import { ReceiptButton } from "@/components/orders/receipt-button";
import { buttonVariants } from "@/components/ui/button";
import { ordersService, promotionsService } from "@/lib/api";
import { isApiError } from "@/lib/api/errors";
import { getSessionUser } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { formatDate, formatTaka } from "@/lib/format";

/** Which page the gateway sent the browser to. Never proof of anything. */
export type PaymentReturn = "success" | "fail" | "cancel";

const UNPAID: Record<
  PaymentReturn,
  { icon: LucideIcon; tone: "warning" | "danger" | "neutral"; title: string; text: string }
> = {
  success: {
    icon: Clock,
    tone: "warning",
    title: "Payment not confirmed yet",
    text: "We haven't had confirmation. Check again in a minute before paying a second time.",
  },
  fail: {
    icon: XCircle,
    tone: "danger",
    title: "Payment didn't go through",
    text: "If money left your account, contact us with your transaction details before trying again.",
  },
  cancel: {
    icon: XCircle,
    tone: "neutral",
    title: "Payment cancelled",
    text: "You left the payment page before paying.",
  },
};

function Panel({
  icon,
  tone,
  title,
  description,
  href,
  action,
  extra,
}: {
  icon: LucideIcon;
  tone: "success" | "warning" | "danger" | "neutral";
  title: string;
  description: string;
  href: string;
  action: string;
  extra?: React.ReactNode;
}) {
  return (
    <StatusPanel
      icon={icon}
      tone={tone}
      eyebrow="Payment"
      title={title}
      description={description}
      actions={
        <>
          {extra}
          <Link href={href} className={buttonVariants({ variant: extra ? "outline" : "default" })}>
            {action}
          </Link>
        </>
      }
    />
  );
}

/** The same parameter names a promotion or an order; only sellers have the former. */
async function lookUp(id: string, role: string) {
  try {
    const options = await apiSessionOptions();
    if (role === "seller") {
      try {
        return { kind: "promotion" as const, promotion: await promotionsService.get(id, options) };
      } catch (error) {
        if (!isApiError(error) || error.status !== 404) throw error;
      }
    }
    return { kind: "order" as const, order: await ordersService.get(id, options) };
  } catch (error) {
    console.error("[grabit] payment lookup failed:", error);
    return { kind: "error" as const };
  }
}

/**
 * Where the gateway lands after paying for an order or a promotion. The URL
 * carries only an id, so what happened is read back from the API.
 */
export async function PaymentResult({
  outcome,
  id,
}: {
  outcome: PaymentReturn;
  id: string | string[] | undefined;
}) {
  if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id)) {
    return (
      <Panel {...UNPAID[outcome]} description={UNPAID[outcome].text} href="/listings" action="Browse listings" />
    );
  }

  const user = await getSessionUser().catch(() => null);
  if (!user) {
    return (
      <Panel
        icon={LogIn}
        tone="neutral"
        title="Log in to see this payment"
        description="Your session ended while you were paying."
        href={`/login?next=${encodeURIComponent(`/payment/${outcome}?orderId=${id}`)}`}
        action="Log in"
      />
    );
  }

  const found = await lookUp(id, user.role);
  const unpaid = { ...UNPAID[outcome], description: UNPAID[outcome].text };

  if (found.kind === "error") {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <ErrorState description="We couldn't check this payment. Try again before paying a second time." />
      </div>
    );
  }

  if (found.kind === "promotion") {
    const { promotion } = found;
    const href = "/dashboard/seller/promotions";
    if (promotion.status !== "paid") {
      return <Panel {...unpaid} href={href} action="Go to promotions" />;
    }
    const until = promotion.expiresAt ? `, until ${formatDate(promotion.expiresAt)}` : "";
    return (
      <Panel
        icon={CheckCircle2}
        tone="success"
        title="Your listing is featured"
        description={`${promotion.title}: ${formatTaka(promotion.amount)} paid for ${promotion.days} days${until}.`}
        href={href}
        action="Go to promotions"
      />
    );
  }

  const { order } = found;
  const href =
    user.role === "seller" ? `/dashboard/seller/purchases/${id}` : `/dashboard/user/orders/${id}`;
  if (order.paymentStatus !== "paid") {
    // The same order can be paid for again (docs/11 §6.3). Not offered after
    // "success": that payment may still be confirmed.
    const retry =
      outcome !== "success" && order.status === "pending" && order.listingId ? (
        <Link href={`/checkout/${order.listingId}`} className={buttonVariants()}>
          {outcome === "fail" ? "Retry payment" : "Resume checkout"}
        </Link>
      ) : undefined;
    return <Panel {...unpaid} href={href} action="View order" extra={retry} />;
  }
  return (
    <Panel
      icon={CheckCircle2}
      tone="success"
      title="Payment received"
      description={`${formatTaka(order.amount)} paid for ${order.title}.`}
      href={href}
      action="View order"
      extra={<ReceiptButton orderId={id} title={order.title} className="h-11 px-5" />}
    />
  );
}
