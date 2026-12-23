import type { Metadata } from "next";

import { PaymentResult } from "@/components/payments/payment-result";

export const metadata: Metadata = {
  title: "Payment result",
};

export default async function PaymentSuccessPage({
  searchParams,
}: PageProps<"/payment/success">) {
  return <PaymentResult outcome="success" id={(await searchParams).orderId} />;
}
