import type { Metadata } from "next";
import Link from "next/link";

import { AdminList } from "@/components/admin/admin-list";
import { FilterBar } from "@/components/admin/filter-bar";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ADMIN_PAGE_SIZE, parseFilters, type Params } from "@/lib/admin/filters";
import { adminService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { formatDate, formatTaka } from "@/lib/format";
import { ArrowDownLeft, ArrowUpRight, Wallet } from "lucide-react";

export const metadata: Metadata = { title: "Transactions" };

const PATH = "/dashboard/admin/transactions";
const money = (value: number | null) => (value === null ? null : formatTaka(value));

/** Manage Transactions — docs/05 §39. */
export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  await requireRole("admin", PATH);
  const filters = parseFilters(await searchParams, {
    search: "text",
    status: ["pending", "paid", "failed", "refunded"],
    type: ["payment", "refund"],
    method: ["sslcommerz"],
    dateFrom: "date",
    dateTo: "date",
  });

  return (
    <div className="flex flex-col gap-5">
      <FilterBar
        basePath={PATH}
        filters={filters}
        fields={[
          { kind: "search", name: "search", label: "Transaction or order ID" },
          {
            kind: "select",
            name: "status",
            label: "Status",
            any: "Any status",
            options: ["pending", "paid", "failed", "refunded"].map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) })),
          },
          {
            kind: "select",
            name: "type",
            label: "Type",
            any: "Payments and refunds",
            options: [{ value: "payment", label: "Payments" }, { value: "refund", label: "Refunds" }],
          },
          { kind: "select", name: "method", label: "Method", any: "Any method", options: [{ value: "sslcommerz", label: "SSLCommerz" }] },
          { kind: "date", name: "dateFrom", label: "From" },
          { kind: "date", name: "dateTo", label: "To" },
        ]}
      />
      <AdminList
        noun="transactions"
        emptyTitle="No transactions yet"
        basePath={PATH}
        filters={filters}
        load={adminService.payments}
        query={{ ...filters, limit: ADMIN_PAGE_SIZE }}
        header={({ total, totals }) => (
          <dl className="grid gap-3 sm:grid-cols-3">
            <StatCard index={0} label="Total paid" icon={ArrowUpRight} value={money(totals.paid)} hint={`${total} transactions match`} />
            <StatCard index={1} label="Total refunded" icon={ArrowDownLeft} value={money(totals.refunded)} hint="Under these filters" />
            <StatCard index={2} label="Net revenue" icon={Wallet} value={money(totals.net)} hint="Paid less refunded" />
          </dl>
        )}
        rowKey={(p) => p.id}
        columns={[
          { header: "Transaction", wide: true, cell: (p) => <span className="break-all font-mono text-xs">{p.transactionId}</span> },
          {
            header: "Order",
            cell: (p) => (
              <Link href={`/dashboard/admin/orders/${p.orderId}`} className="font-mono text-primary hover:underline">
                …{p.orderId.slice(-8)}
              </Link>
            ),
          },
          { header: "Buyer", cell: (p) => p.buyerName },
          { header: "Seller", cell: (p) => p.sellerName },
          {
            header: "Amount",
            cell: (p) => (
              <span className="whitespace-nowrap font-mono">
                {p.type === "refund" ? "− " : ""}{formatTaka(p.amount)}
              </span>
            ),
          },
          { header: "Method", cell: (p) => <span className="uppercase">{p.method}</span> },
          { header: "Status", cell: (p) => <StatusBadge status={p.status} /> },
          { header: "Date", cell: (p) => formatDate(p.createdAt) },
        ]}
      />
    </div>
  );
}
