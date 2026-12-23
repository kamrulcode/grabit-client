import type { Metadata } from "next";

import { PaymentResult } from "@/components/payments/payment-result";

export const metadata: Metadata = {
  title: "Payment cancelled",
};

export default async function PaymentCancelledPage({
  searchParams,
}: PageProps<"/payment/cancel">) {
  return <PaymentResult outcome="cancel" id={(await searchParams).orderId} />;
}
