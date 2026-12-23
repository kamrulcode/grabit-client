import { ChartCard } from "@/components/admin/chart-card";
import { Bars, TrendLines } from "@/components/admin/charts";
import { hasTrend, monthlyRows, type ChartRow, type ChartSeries } from "@/lib/admin/charts";
import type { AdminTrends, ApplicationStats } from "@/lib/api";
import type { Section } from "@/lib/dashboard/load";
import { formatTaka } from "@/lib/format";

const REVENUE: ChartSeries = { key: "revenue", label: "Revenue", color: "var(--chart-1)" };
const LISTINGS: ChartSeries[] = [
  { key: "created", label: "Created", color: "var(--chart-1)" },
  { key: "approved", label: "Approved", color: "var(--chart-2)" },
];
const ORDERS: ChartSeries[] = [
  { key: "orders", label: "Placed", color: "var(--chart-1)" },
  { key: "delivered", label: "Delivered", color: "var(--chart-2)" },
];
const APPLICATIONS: ChartSeries[] = [
  { key: "submitted", label: "Submitted", color: "var(--chart-1)" },
  { key: "approved", label: "Approved", color: "var(--chart-2)" },
  { key: "rejected", label: "Rejected", color: "var(--chart-3)" },
];
/** The API returns all time; show the latest of it. */
const APPLICATION_MONTHS = 12;

function table(rows: ChartRow[], series: ChartSeries[], cell: (n: number) => string | number) {
  return {
    columns: ["Month", ...series.map((s) => s.label)],
    rows: rows.map((row) => [row.label, ...series.map((s) => cell(Number(row[s.key])))]),
  };
}

export function TrendCharts({
  trends,
  months,
}: {
  trends: Section<AdminTrends>;
  months: number;
}) {
  const data = trends.status === "ok" ? trends.data : null;
  const problem = trends.status === "ok" ? null : trends.status;
  const period = `Last ${months} months`;

  const revenue = monthlyRows(data?.orders ?? [], [REVENUE]);
  const listings = monthlyRows(data?.listings ?? [], LISTINGS);
  const orders = monthlyRows(data?.orders ?? [], ORDERS);

  return (
    <>
      <ChartCard
        title="Monthly revenue"
        description={`Paid orders, by the month placed · ${period.toLowerCase()}`}
        problem={problem}
        empty={!hasTrend(revenue, [REVENUE])}
        table={table(revenue, [REVENUE], formatTaka)}
      >
        <Bars data={revenue} series={[REVENUE]} format="taka" />
      </ChartCard>
      <ChartCard
        title="Listing trend"
        description={`Listings by the month they were created · ${period.toLowerCase()}`}
        problem={problem}
        empty={!hasTrend(listings, LISTINGS)}
        legend={LISTINGS}
        table={table(listings, LISTINGS, (n) => n)}
      >
        <TrendLines data={listings} series={LISTINGS} />
      </ChartCard>
      <ChartCard
        title="Order trend"
        description={`Orders by the month they were placed · ${period.toLowerCase()}`}
        problem={problem}
        empty={!hasTrend(orders, ORDERS)}
        legend={ORDERS}
        table={table(orders, ORDERS, (n) => n)}
      >
        <TrendLines data={orders} series={ORDERS} />
      </ChartCard>
    </>
  );
}

/**
 * Bars rather than lines: the API leaves out months with no applications, and
 * a line would draw straight across the gap.
 */
export function ApplicationChart({ stats }: { stats: Section<ApplicationStats> }) {
  const data = stats.status === "ok" ? stats.data : null;
  const months = (data?.monthlyTrend ?? []).slice(-APPLICATION_MONTHS);
  const rows = monthlyRows(months, APPLICATIONS);
  const review =
    typeof data?.avgReviewTimeHours === "number"
      ? ` · average review takes ${data.avgReviewTimeHours} h`
      : "";

  return (
    <ChartCard
      title="Seller applications"
      description={`Months with applications${review}`}
      problem={stats.status === "ok" ? null : stats.status}
      empty={rows.length === 0}
      legend={APPLICATIONS}
      table={{
        columns: ["Month", ...APPLICATIONS.map((s) => s.label), "Approval rate"],
        rows: rows.map((row, i) => [
          row.label,
          ...APPLICATIONS.map((s) => Number(row[s.key])),
          `${months[i].approvalRate}%`,
        ]),
      }}
    >
      <Bars data={rows} series={APPLICATIONS} />
    </ChartCard>
  );
}
