import { Package } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { OrderList } from "@/components/orders/order-list";
import { ordersService } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";

export async function RecentOrders() {
  const result = await loadSection(async () =>
    ordersService.mine({ limit: 5 }, await apiSessionOptions()),
  );

  if (result.status !== "ok") {
    return <SectionProblem status={result.status} icon={Package} what="orders" />;
  }

  if (result.data.orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="When you buy something, it will show up here."
        action={{ label: "Browse listings", href: "/listings" }}
      />
    );
  }

  return <OrderList orders={result.data.orders} />;
}
