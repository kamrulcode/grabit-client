import { cache, Suspense } from "react";
import type { Metadata } from "next";

import { ChartSkeleton } from "@/components/admin/chart-card";
import { CategoryChart, ListingStatusChart } from "@/components/admin/distribution-charts";
import { ActionQueue, SummaryCards, SummarySkeleton } from "@/components/admin/summary";
import { ApplicationChart, TrendCharts } from "@/components/admin/trend-charts";
import { analyticsService } from "@/lib/api";
import { requireRole } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";

export const metadata: Metadata = {
  title: "Admin dashboard",
};

const TREND_MONTHS = 6;

/** The cards, the queue and the donut share one request. */
const loadSummary = cache(() =>
  loadSection(async () => analyticsService.adminSummary(await apiSessionOptions())),
);

async function Figures() {
  const summary = await loadSummary();
  return (
    <div className="flex flex-col gap-3">
      <SummaryCards summary={summary} />
      <ActionQueue summary={summary} />
    </div>
  );
}

async function Trends() {
  const trends = await loadSection(async () =>
    analyticsService.adminTrends(TREND_MONTHS, await apiSessionOptions()),
  );
  return <TrendCharts trends={trends} months={TREND_MONTHS} />;
}

async function Applications() {
  const stats = await loadSection(async () =>
    analyticsService.adminApplications(await apiSessionOptions()),
  );
  return <ApplicationChart stats={stats} />;
}

async function Statuses() {
  return <ListingStatusChart summary={await loadSummary()} />;
}

async function Categories() {
  const categories = await loadSection(async () =>
    analyticsService.adminCategories(await apiSessionOptions()),
  );
  return <CategoryChart categories={categories} />;
}

/**
 * Admin Overview — docs/05 §33. Every figure is a backend aggregation
 * (docs/13); nothing here counts, sums or groups records.
 */
export default async function AdminDashboardPage() {
  await requireRole("admin", "/dashboard/admin");

  return (
    <div className="flex flex-col gap-5">
      <Suspense fallback={<SummarySkeleton />}>
        <Figures />
      </Suspense>

      <div className="grid gap-4 xl:grid-cols-2">
        <Suspense
          fallback={
            <>
              {["Monthly revenue", "Listing trend", "Order trend"].map((title) => (
                <ChartSkeleton key={title} title={title} />
              ))}
            </>
          }
        >
          <Trends />
        </Suspense>
        <Suspense fallback={<ChartSkeleton title="Seller applications" />}>
          <Applications />
        </Suspense>
        <Suspense fallback={<ChartSkeleton title="Listing status" />}>
          <Statuses />
        </Suspense>
        <Suspense fallback={<ChartSkeleton title="Popular categories" />}>
          <Categories />
        </Suspense>
      </div>
    </div>
  );
}
