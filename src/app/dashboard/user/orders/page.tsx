import type { Metadata } from "next";

import { MyOrders } from "@/components/orders/my-orders";
import { requireRole } from "@/lib/auth-guard";
import { ORDERS_PATH, parseOrderFilters } from "@/lib/orders/filters";

export const metadata: Metadata = {
  title: "My orders",
};

/** My Orders — docs/05 §19. The API scopes the list to the token's user. */
export default async function BuyerOrdersPage({
  searchParams,
}: PageProps<"/dashboard/user/orders">) {
  await requireRole("user", ORDERS_PATH);
  const filters = parseOrderFilters(await searchParams);

  return <MyOrders filters={filters} basePath={ORDERS_PATH} />;
}
