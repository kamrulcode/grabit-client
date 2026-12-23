import type { Metadata } from "next";
import Link from "next/link";

import { AdminList } from "@/components/admin/admin-list";
import { FilterBar } from "@/components/admin/filter-bar";
import { OrderAdminActions } from "@/components/admin/order-actions";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { ADMIN_PAGE_SIZE, parseFilters, type Params } from "@/lib/admin/filters";
import { adminService, ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate, formatTaka } from "@/lib/format";

export const metadata: Metadata = { title: "Manage orders" };

const PATH = "/dashboard/admin/orders";
const options = (values: readonly string[]) =>
  values.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

/** Manage Orders — docs/05 §38. */
export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireRole("admin", PATH);
  const filters = parseFilters(await searchParams, {
    search: "text",
    status: ORDER_STATUSES,
    paymentStatus: PAYMENT_STATUSES,
    dateFrom: "date",
    dateTo: "date",
    buyerId: "id",
    sellerId: "id",
  });

  return (
    <div className="flex flex-col gap-5">
      <FilterBar
        basePath={PATH}
        filters={filters}
        keep={["buyerId", "sellerId"]}
        fields={[
          { kind: "search", name: "search", label: "Order ID, buyer or seller" },
          { kind: "select", name: "status", label: "Order status", any: "Any status", options: options(ORDER_STATUSES) },
          { kind: "select", name: "paymentStatus", label: "Payment status", any: "Any payment", options: options(PAYMENT_STATUSES) },
          { kind: "date", name: "dateFrom", label: "From" },
          { kind: "date", name: "dateTo", label: "To" },
        ]}
      />
      {filters.buyerId || filters.sellerId ? (
        <p className="text-sm text-ink-500">Showing one account’s orders. Clear to see everyone’s.</p>
      ) : null}
      <AdminList
        noun="orders"
        emptyTitle="No orders yet"
        basePath={PATH}
        filters={filters}
        load={adminService.orders}
        query={{ ...filters, limit: ADMIN_PAGE_SIZE }}
        header={({ total, totalValue }) => (
          <p className="text-sm text-ink-500">
            <span className="font-mono text-ink">{total}</span> orders
            {totalValue === null ? null : (
              <> · <span className="font-mono text-ink">{formatTaka(totalValue)}</span> paid</>
            )}
          </p>
        )}
        rowKey={(o) => o.id}
        columns={[
          {
            header: "Order",
            wide: true,
            cell: (o) => (
              <>
                <Link href={`${PATH}/${o.id}`} className="font-medium hover:text-primary hover:underline">{o.title}</Link>
                <span className="block break-all font-mono text-xs text-ink-500">#{o.id}</span>
              </>
            ),
          },
          { header: "Buyer → seller", cell: (o) => `${o.buyer?.name ?? "Unknown"} → ${o.sellerName ?? "Unknown"}` },
          { header: "Amount", cell: (o) => <span className="whitespace-nowrap font-mono">{formatTaka(o.amount)}</span> },
          { header: "Payment", cell: (o) => <StatusBadge status={o.paymentStatus} /> },
          { header: "Status", cell: (o) => <StatusBadge status={o.status} /> },
          { header: "Placed", cell: (o) => formatDate(o.createdAt) },
          {
            header: "Actions",
            wide: true,
            cell: (o) => (
              <div className="flex flex-wrap justify-end gap-2 xl:justify-start">
                <Link href={`${PATH}/${o.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>Details</Link>
                <OrderAdminActions order={o} />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
