import type { Metadata } from "next";

import { OrderDetails } from "@/components/orders/order-details";
import { requireRole } from "@/lib/auth-guard";
import { PURCHASES_PATH } from "@/lib/orders/filters";

export const metadata: Metadata = {
  title: "Purchase details",
};

/** Purchase Details — docs/05 §31. */
export default async function SellerPurchasePage({
  params,
}: PageProps<"/dashboard/seller/purchases/[id]">) {
  const { id } = await params;
  const user = await requireRole("seller", `${PURCHASES_PATH}/${id}`);

  return (
    <OrderDetails id={id} user={user} view="buyer" backHref={PURCHASES_PATH} backLabel="All purchases" />
  );
}
