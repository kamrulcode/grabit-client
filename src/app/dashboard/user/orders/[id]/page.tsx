import type { Metadata } from "next";

import { OrderDetails } from "@/components/orders/order-details";
import { requireRole } from "@/lib/auth-guard";
import { ORDERS_PATH } from "@/lib/orders/filters";

export const metadata: Metadata = {
  title: "Order details",
};

/** Order Details — docs/05 §20. */
export default async function BuyerOrderPage({
  params,
}: PageProps<"/dashboard/user/orders/[id]">) {
  const { id } = await params;
  const user = await requireRole("user", `${ORDERS_PATH}/${id}`);

  return (
    <OrderDetails id={id} user={user} view="buyer" backHref={ORDERS_PATH} backLabel="All orders" />
  );
}
