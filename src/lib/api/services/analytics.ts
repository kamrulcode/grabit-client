import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/errors";
import type { RequestOptions } from "@/lib/api/types";
import { poishaToTaka } from "@/lib/format";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/**
 * `GET /analytics/buyer`. docs/08 §12 lists what it returns but not the exact
 * JSON, so the field names here follow the pipeline in docs/13 §2.1. The
 * server must match them when it is built.
 */
export interface ApiBuyerAnalytics {
  totalOrders?: number;
  /** Integer poisha, paid orders only. */
  totalSpent?: number;
  byStatus?: Array<{ status: string; count: number }>;
}

export interface BuyerStats {
  totalOrders: number;
  pendingOrders: number;
  /** Whole Taka. */
  totalSpent: number;
}

export function toBuyerStats(input: ApiBuyerAnalytics | null): BuyerStats {
  // Every figure comes from the server's aggregation. A response missing one
  // is a failure, not a zero.
  if (
    !input ||
    typeof input.totalOrders !== "number" ||
    typeof input.totalSpent !== "number" ||
    !Array.isArray(input.byStatus)
  ) {
    throw new ApiError("Unexpected analytics response", { status: 502 });
  }

  return {
    totalOrders: input.totalOrders,
    pendingOrders:
      input.byStatus.find((row) => row.status === "pending")?.count ?? 0,
    totalSpent: poishaToTaka(input.totalSpent),
  };
}

/**
 * Admin analytics (docs/08 §12, docs/13 §4). Every figure is a server
 * aggregation; this only checks the shape and converts poisha to Taka.
 * The shapes follow the server's `analytics.service.ts`.
 */
export interface ApiAdminSummary {
  users?: { total?: number; buyers?: number; sellers?: number; banned?: number };
  sellers?: { total?: number; pending?: number; approved?: number; rejected?: number; suspended?: number };
  listings?: { total?: number; approved?: number; pending?: number; rejected?: number; sold?: number };
  orders?: { total?: number; pending?: number; delivered?: number };
  /** Integer poisha, paid orders only. */
  revenue?: { total?: number; net?: number; refunded?: number };
  queue?: { pendingApplications?: number; pendingListings?: number };
}

export interface ApiAdminTrends {
  listings?: Array<{ month: string; created: number; approved: number }>;
  /** `revenue` is integer poisha. */
  orders?: Array<{ month: string; orders: number; revenue: number; delivered: number }>;
}

/** `GET /analytics/admin/seller-applications`. All time; quiet months are absent. */
export interface ApiApplicationStats {
  monthlyTrend?: Array<{
    month: string;
    submitted: number;
    approved: number;
    rejected: number;
    /** Percent. */
    approvalRate: number;
  }>;
  avgReviewTimeHours?: number | null;
}

export interface ApiCategoryStat {
  _id: string;
  name: string;
  listingCount: number;
  approvedCount?: number;
}

/** A headline figure is required; a missing breakdown entry is just not shown. */
type Parts<K extends string> = { total: number } & Partial<Record<K, number>>;

export interface AdminSummary {
  users: Parts<"buyers" | "sellers" | "banned">;
  sellers: Parts<"pending" | "approved" | "rejected" | "suspended">;
  listings: Parts<"approved" | "pending" | "rejected" | "sold">;
  orders: Parts<"pending" | "delivered">;
  /** Whole Taka. */
  revenue: { total: number; net: number | null; refunded: number | null };
  queue: { pendingApplications: number; pendingListings: number };
}

export interface AdminTrends {
  listings: NonNullable<ApiAdminTrends["listings"]>;
  /** `revenue` in whole Taka. */
  orders: NonNullable<ApiAdminTrends["orders"]>;
}

export interface ApplicationStats {
  monthlyTrend: NonNullable<ApiApplicationStats["monthlyTrend"]>;
  avgReviewTimeHours: number | null;
}

export type CategoryStat = Pick<ApiCategoryStat, "name" | "listingCount"> & {
  id: string;
};

const unexpected = () =>
  new ApiError("Unexpected analytics response", { status: 502 });

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

export function toAdminSummary(input: ApiAdminSummary | null): AdminSummary {
  const { users, sellers, listings, orders, revenue, queue } = input ?? {};

  // A missing figure is a failure, never a zero.
  if (
    !isNumber(users?.total) ||
    !isNumber(sellers?.total) ||
    !isNumber(listings?.total) ||
    !isNumber(orders?.total) ||
    !isNumber(revenue?.total) ||
    !isNumber(queue?.pendingApplications) ||
    !isNumber(queue?.pendingListings)
  ) {
    throw unexpected();
  }

  return {
    users: users as AdminSummary["users"],
    sellers: sellers as AdminSummary["sellers"],
    listings: listings as AdminSummary["listings"],
    orders: orders as AdminSummary["orders"],
    revenue: {
      total: poishaToTaka(revenue.total),
      net: isNumber(revenue.net) ? poishaToTaka(revenue.net) : null,
      refunded: isNumber(revenue.refunded) ? poishaToTaka(revenue.refunded) : null,
    },
    queue: queue as AdminSummary["queue"],
  };
}

export function toAdminTrends(input: ApiAdminTrends | null): AdminTrends {
  const { listings, orders } = input ?? {};

  if (!Array.isArray(listings) || !Array.isArray(orders)) throw unexpected();

  return {
    listings,
    orders: orders.map((row) => ({ ...row, revenue: poishaToTaka(row.revenue) })),
  };
}

export function toApplicationStats(input: ApiApplicationStats | null): ApplicationStats {
  if (!Array.isArray(input?.monthlyTrend)) throw unexpected();

  return {
    monthlyTrend: input.monthlyTrend,
    avgReviewTimeHours: isNumber(input.avgReviewTimeHours)
      ? input.avgReviewTimeHours
      : null,
  };
}

export function toCategoryStats(input: ApiCategoryStat[] | null): CategoryStat[] {
  if (!Array.isArray(input)) throw unexpected();

  // The server sorts and limits (docs/13 §4.4).
  return input.map((row) => ({
    id: row._id,
    name: row.name,
    listingCount: row.listingCount,
  }));
}

export const analyticsService = {
  async adminSummary(options?: ReadOptions): Promise<AdminSummary> {
    return toAdminSummary(
      await api.get<ApiAdminSummary>(endpoints.analytics.admin, options),
    );
  },

  async adminTrends(months: number, options?: ReadOptions): Promise<AdminTrends> {
    return toAdminTrends(
      await api.get<ApiAdminTrends>(endpoints.analytics.adminTrends, {
        ...options,
        query: { months },
      }),
    );
  },

  async adminApplications(options?: ReadOptions): Promise<ApplicationStats> {
    return toApplicationStats(
      await api.get<ApiApplicationStats>(endpoints.analytics.adminApplications, options),
    );
  },

  async adminCategories(options?: ReadOptions): Promise<CategoryStat[]> {
    return toCategoryStats(
      await api.get<ApiCategoryStat[]>(endpoints.analytics.adminCategories, options),
    );
  },

  async buyer(options?: ReadOptions): Promise<BuyerStats> {
    return toBuyerStats(
      await api.get<ApiBuyerAnalytics>(endpoints.analytics.buyer, options),
    );
  },
};
