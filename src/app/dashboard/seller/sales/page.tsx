import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PackageSearch, Receipt } from "lucide-react";

import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { OrderFilterBar } from "@/components/orders/order-filters";
import { OrderListSkeleton } from "@/components/orders/order-list-skeleton";
import { SalesList } from "@/components/orders/sales-list";
import { Pagination } from "@/components/shared/pagination";
import { ordersService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import { formatTaka } from "@/lib/format";
import {
  hasOrderFilters,
  ORDERS_PAGE_SIZE,
  ordersHref,
  parseOrderFilters,
  SALES_PATH,
  type OrderFilters,
} from "@/lib/orders/filters";
import { SELLER_LISTINGS_PATH } from "@/lib/seller/listing-filters";

export const metadata: Metadata = {
  title: "My sales",
};

function Figure({ label, value, href }: { label: string; value: string; href?: string }) {
  const body = (
    <>
      <span className="block text-xs text-ink-500">{label}</span>
      <span className="mt-1 block font-mono text-lg font-bold text-ink">{value}</span>
    </>
  );
  const box = "block rounded-md border border-line bg-surface p-4";

  return href ? (
    <Link href={href} className={`${box} hover:border-primary`}>{body}</Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

async function Results({ filters }: { filters: OrderFilters }) {
  const result = await loadSection(async () =>
    ordersService.sales(
      { ...filters, limit: ORDERS_PAGE_SIZE },
      await apiSessionOptions(),
    ),
  );

  if (result.status !== "ok") {
    return <SectionProblem status={result.status} icon={Receipt} what="sales" />;
  }

  const { orders, total, totalPages, summary } = result.data;
  const narrowed = hasOrderFilters(filters);

  if (orders.length === 0) {
    return narrowed || filters.page > 1 ? (
      <EmptyState
        icon={PackageSearch}
        title={
          filters.status && !filters.search && !filters.paymentStatus
            ? `No ${filters.status} orders`
            : "No orders match"
        }
        description="Try another status or search."
        action={{ label: "Show all sales", href: SALES_PATH }}
      />
    ) : (
      <EmptyState
        icon={Receipt}
        title="No orders yet"
        description="Share your listings to get your first sale."
        action={{ label: "View my listings", href: SELLER_LISTINGS_PATH }}
      />
    );
  }

  return (
    <>
      {summary ? (
        <section aria-label="Sales summary" className="mb-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Figure label="Paid total" value={formatTaka(summary.paidTotal)} />
            <Figure
              label="Waiting to ship"
              value={String(summary.pendingShipments)}
              href={ordersHref({ page: 1 }, { status: "confirmed" }, SALES_PATH)}
            />
            <Figure label="Delivered" value={String(summary.delivered)} />
          </div>
          {narrowed ? (
            <p className="mt-2 text-xs text-ink-500">
              Figures cover the orders matching these filters.
            </p>
          ) : null}
        </section>
      ) : null}

      <SalesList orders={orders} />
      <Pagination
        label="Sales pages"
        className="mt-6 pt-6"
        page={filters.page}
        limit={ORDERS_PAGE_SIZE}
        total={total}
        totalPages={totalPages}
        hrefFor={(page) => ordersHref(filters, { page }, SALES_PATH)}
      />
    </>
  );
}

/** My Sales — docs/05 §30. The API scopes the list to the token's seller. */
export default async function SellerSalesPage({
  searchParams,
}: PageProps<"/dashboard/seller/sales">) {
  await requireRole("seller", SALES_PATH);
  const filters = parseOrderFilters(await searchParams);

  return (
    <div className="flex flex-col gap-5">
      <OrderFilterBar filters={filters} basePath={SALES_PATH} />

      <Suspense
        key={ordersHref(filters, { page: filters.page }, SALES_PATH)}
        fallback={<OrderListSkeleton />}
      >
        <Results filters={filters} />
      </Suspense>
    </div>
  );
}
