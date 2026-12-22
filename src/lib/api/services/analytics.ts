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

export const analyticsService = {
  async buyer(options?: ReadOptions): Promise<BuyerStats> {
    return toBuyerStats(
      await api.get<ApiBuyerAnalytics>(endpoints.analytics.buyer, options),
    );
  },
};
