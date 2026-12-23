import type { Metadata } from "next";

import { MyOrders } from "@/components/orders/my-orders";
import { requireRole } from "@/lib/auth-guard";
import { parseOrderFilters, PURCHASES_PATH } from "@/lib/orders/filters";

export const metadata: Metadata = {
  title: "My purchases",
};

/** My Purchases — docs/05 §31: a seller's own buying. */
export default async function SellerPurchasesPage({
  searchParams,
}: PageProps<"/dashboard/seller/purchases">) {
  await requireRole("seller", PURCHASES_PATH);
  const filters = parseOrderFilters(await searchParams);

  return <MyOrders filters={filters} basePath={PURCHASES_PATH} />;
}
