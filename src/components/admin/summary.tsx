import Link from "next/link";
import {
  ClipboardList,
  Package,
  Receipt,
  Store,
  Users,
  Wallet,
} from "lucide-react";

import { StatCard } from "@/components/dashboard/stat-card";
import { ErrorState } from "@/components/feedback/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminSummary } from "@/lib/api";
import type { Section } from "@/lib/dashboard/load";
import { formatTaka } from "@/lib/format";

const count = (value: number) => value.toLocaleString("en-US");

const noun = (value: number | undefined, word: string) =>
  value === 1 ? word : `${word}s`;

/** Only the parts the server sent are listed. */
function breakdown(parts: Array<[number | null | undefined, string]>): string {
  return parts
    .filter((part): part is [number, string] => typeof part[0] === "number")
    .map(([value, label]) => `${count(value)} ${label}`)
    .join(" · ");
}

const GRID = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3";

export function SummaryCards({ summary }: { summary: Section<AdminSummary> }) {
  const data = summary.status === "ok" ? summary.data : null;
  const missing = summary.status === "unavailable" ? "Not available yet" : "Couldn't load";

  return (
    <div className="flex flex-col gap-3">
      {summary.status === "error" ? (
        <ErrorState description="We couldn't load the platform figures." className="py-6" />
      ) : null}

      <dl className={GRID}>
        <StatCard index={0}
          label="Total users"
          icon={Users}
          value={data ? count(data.users.total) : null}
          hint={data ? breakdown([[data.users.buyers, noun(data.users.buyers, "buyer")], [data.users.sellers, noun(data.users.sellers, "seller")], [data.users.banned, "banned"]]) : missing}
        />
        <StatCard index={1}
          label="Total sellers"
          icon={Store}
          value={data ? count(data.sellers.total) : null}
          hint={data ? breakdown([[data.sellers.approved, "approved"], [data.sellers.pending, "pending"], [data.sellers.rejected, "rejected"], [data.sellers.suspended, "suspended"]]) : missing}
        />
        <StatCard index={2}
          label="Total listings"
          icon={Package}
          value={data ? count(data.listings.total) : null}
          hint={data ? breakdown([[data.listings.approved, "active"], [data.listings.pending, "pending"], [data.listings.sold, "sold"]]) : missing}
        />
        <StatCard index={3}
          label="Total orders"
          icon={ClipboardList}
          value={data ? count(data.orders.total) : null}
          hint={data ? breakdown([[data.orders.delivered, "delivered"], [data.orders.pending, "pending"]]) : missing}
        />
        <div className="grid sm:col-span-2">
          <StatCard index={4}
            label="Total revenue"
            icon={Wallet}
            value={data ? formatTaka(data.revenue.total) : null}
            hint={
              data
                ? [
                    "Paid orders",
                    data.revenue.net === null ? null : `${formatTaka(data.revenue.net)} net`,
                    data.revenue.refunded === null ? null : `${formatTaka(data.revenue.refunded)} refunded`,
                  ].filter(Boolean).join(" · ")
                : missing
            }
          />
        </div>
      </dl>
    </div>
  );
}

/** What needs an admin now, each linking to where it is handled. */
export function ActionQueue({ summary }: { summary: Section<AdminSummary> }) {
  if (summary.status !== "ok") return null;
  const { pendingApplications, pendingListings } = summary.data.queue;

  return (
    <section aria-label="Waiting for review" className="grid gap-3 sm:grid-cols-2">
      {[
        { value: pendingApplications, label: "seller applications awaiting review", icon: Store, href: "/dashboard/admin/sellers" },
        { value: pendingListings, label: "listings awaiting approval", icon: Receipt, href: "/dashboard/admin/listings" },
      ].map(({ value, label, icon: Icon, href }) => (
        <Link key={label} href={href} className="flex items-center gap-3 rounded-md border border-warning/40 bg-warning-tint p-4 text-sm text-ink hover:border-warning">
          <Icon className="size-5 shrink-0 text-warning" aria-hidden="true" />
          {value > 0 ? (
            <span><span className="font-mono text-lg font-bold">{count(value)}</span> {label}</span>
          ) : (
            <span>All caught up: no {label}</span>
          )}
        </Link>
      ))}
    </section>
  );
}

export function SummarySkeleton() {
  return (
    <div role="status" aria-label="Loading platform figures" className={GRID}>
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className={i === 4 ? "h-33 sm:col-span-2" : "h-33"} />
      ))}
    </div>
  );
}
