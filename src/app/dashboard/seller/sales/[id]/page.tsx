import type { Metadata } from "next";

import { OrderDetails } from "@/components/orders/order-details";
import { requireRole } from "@/lib/auth-guard";
import { SALES_PATH } from "@/lib/orders/filters";

export const metadata: Metadata = {
  title: "Sale details",
};

/** One order received by the seller — docs/05 §30. */
export default async function SellerSalePage({
  params,
}: PageProps<"/dashboard/seller/sales/[id]">) {
  const { id } = await params;
  const user = await requireRole("seller", `${SALES_PATH}/${id}`);

  return (
    <OrderDetails id={id} user={user} view="seller" backHref={SALES_PATH} backLabel="All sales" />
  );
}
