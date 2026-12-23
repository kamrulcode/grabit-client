import { ChartCard } from "@/components/admin/chart-card";
import { Bars, Donut } from "@/components/admin/charts";
import type { AdminSummary, CategoryStat } from "@/lib/api";
import type { Section } from "@/lib/dashboard/load";

/** Status colours, so the chart agrees with the badges (docs/04 §2.5). */
const STATUSES = [
  { key: "approved", label: "Active (approved)", color: "var(--success)" },
  { key: "pending", label: "Pending", color: "var(--warning)" },
  { key: "sold", label: "Sold", color: "var(--ink-300)" },
  { key: "rejected", label: "Rejected", color: "var(--danger)" },
] as const;

export function ListingStatusChart({ summary }: { summary: Section<AdminSummary> }) {
  const listings = summary.status === "ok" ? summary.data.listings : null;
  const slices = STATUSES.flatMap(({ key, label, color }) => {
    const value = listings?.[key];
    return typeof value === "number" ? [{ label, value, color }] : [];
  });

  return (
    <ChartCard
      title="Listing status"
      description="Every listing that has not been deleted"
      problem={summary.status === "ok" ? null : summary.status}
      empty={!listings || listings.total === 0}
    >
      <div className="flex flex-col items-center gap-4 sm:h-70 sm:flex-row lg:h-80">
        <div className="w-full flex-1" aria-hidden="true">
          <Donut slices={slices} />
        </div>
        {/* Legend and table in one: the counts are always readable. */}
        <ul className="w-full text-sm sm:w-48">
          {slices.map((slice) => (
            <li key={slice.label} className="flex items-center gap-2 border-b border-line py-2 last:border-0">
              <span aria-hidden="true" className="size-2.5 rounded-sm" style={{ background: slice.color }} />
              <span className="text-ink-700">{slice.label}</span>
              <span className="ml-auto font-mono font-semibold text-ink">{slice.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}

export function CategoryChart({ categories }: { categories: Section<CategoryStat[]> }) {
  const rows = (categories.status === "ok" ? categories.data : []).map((category) => ({
    label: category.name,
    listings: category.listingCount,
  }));

  return (
    <ChartCard
      title="Popular categories"
      description="Categories with the most listings"
      problem={categories.status === "ok" ? null : categories.status}
      empty={!rows.some((row) => row.listings > 0)}
      table={{ columns: ["Category", "Listings"], rows: rows.map((r) => [r.label, r.listings]) }}
    >
      <Bars data={rows} series={[{ key: "listings", label: "Listings", color: "var(--chart-1)" }]} horizontal />
    </ChartCard>
  );
}
