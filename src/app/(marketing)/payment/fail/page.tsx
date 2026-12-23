import type { Metadata } from "next";

import { PaymentResult } from "@/components/payments/payment-result";

export const metadata: Metadata = {
  title: "Payment failed",
};

export default async function PaymentFailedPage({
  searchParams,
}: PageProps<"/payment/fail">) {
  return <PaymentResult outcome="fail" id={(await searchParams).orderId} />;
}
