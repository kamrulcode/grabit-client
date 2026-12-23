import { Suspense } from "react";
import { Package, PackageSearch } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { OrderFilterBar } from "@/components/orders/order-filters";
import { OrderList } from "@/components/orders/order-list";
import { OrderListSkeleton } from "@/components/orders/order-list-skeleton";
import { Pagination } from "@/components/shared/pagination";
import { ordersService } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import {
  hasOrderFilters,
  ORDERS_PAGE_SIZE,
  ordersHref,
  type OrderFilters,
} from "@/lib/orders/filters";

async function Results({
  filters,
  basePath,
}: {
  filters: OrderFilters;
  basePath: string;
}) {
  const result = await loadSection(async () =>
    ordersService.mine(
      { ...filters, limit: ORDERS_PAGE_SIZE },
      await apiSessionOptions(),
    ),
  );

  if (result.status !== "ok") {
    return <SectionProblem status={result.status} icon={Package} what="orders" />;
  }

  const { orders, total, totalPages } = result.data;

  if (orders.length === 0) {
    // A page past the end has orders elsewhere, so it offers the way back.
    const filtered = hasOrderFilters(filters) || filters.page > 1;

    return filtered ? (
      <EmptyState
        icon={PackageSearch}
        title="No orders match"
        description="Try another status or search."
        action={{ label: "Show all orders", href: basePath }}
      />
    ) : (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="When you buy something, it will show up here."
        action={{ label: "Browse listings", href: "/listings" }}
      />
    );
  }

  return (
    <>
      <OrderList orders={orders} basePath={basePath} />
      <Pagination
        label="Order pages"
        className="mt-6 pt-6"
        page={filters.page}
        limit={ORDERS_PAGE_SIZE}
        total={total}
        totalPages={totalPages}
        hrefFor={(page) => ordersHref(filters, { page }, basePath)}
      />
    </>
  );
}

/**
 * The signed-in account's own buying: the buyer's My Orders and the seller's
 * My Purchases (docs/05 §19 and §31).
 */
export function MyOrders({
  filters,
  basePath,
}: {
  filters: OrderFilters;
  basePath: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      <OrderFilterBar filters={filters} basePath={basePath} />

      <Suspense
        key={ordersHref(filters, { page: filters.page }, basePath)}
        fallback={<OrderListSkeleton />}
      >
        <Results filters={filters} basePath={basePath} />
      </Suspense>
    </div>
  );
}
