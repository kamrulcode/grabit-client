import { Suspense } from "react";
import type { Metadata } from "next";
import { Package, PackageSearch } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { OrderFilterBar } from "@/components/orders/order-filters";
import { OrderList } from "@/components/orders/order-list";
import { Pagination } from "@/components/shared/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { ordersService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import {
  hasOrderFilters,
  ORDERS_PAGE_SIZE,
  ORDERS_PATH,
  ordersHref,
  parseOrderFilters,
  type OrderFilters,
} from "@/lib/orders/filters";

export const metadata: Metadata = {
  title: "My orders",
};

async function Results({ filters }: { filters: OrderFilters }) {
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
        action={{ label: "Show all orders", href: ORDERS_PATH }}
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
      <OrderList orders={orders} />
      <Pagination
        label="Order pages"
        className="mt-6 pt-6"
        page={filters.page}
        limit={ORDERS_PAGE_SIZE}
        total={total}
        totalPages={totalPages}
        hrefFor={(page) => ordersHref(filters, { page })}
      />
    </>
  );
}

/** My Orders — docs/05 §19. The API scopes the list to the token's user. */
export default async function BuyerOrdersPage({
  searchParams,
}: PageProps<"/dashboard/user/orders">) {
  await requireRole("user", ORDERS_PATH);
  const filters = parseOrderFilters(await searchParams);

  return (
    <div className="flex flex-col gap-5">
      <OrderFilterBar filters={filters} />

      <Suspense
        key={ordersHref(filters, { page: filters.page })}
        fallback={
          <div role="status" aria-label="Loading orders" className="flex flex-col gap-3">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        }
      >
        <Results filters={filters} />
      </Suspense>
    </div>
  );
}
