import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/lib/api/types";
import { poishaToTaka } from "@/lib/format";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/**
 * Prices in whole Taka, mirroring `PROMOTION_PLANS` on the server, which has
 * no route to read them. The server alone decides what is charged, so a
 * different amount in its reply is shown before the seller goes on to pay.
 */
export const PROMOTION_PLANS = [
  { days: 7, price: 499 },
  { days: 30, price: 1499 },
] as const;

export type PromotionDays = (typeof PROMOTION_PLANS)[number]["days"];

export interface ApiPromotion {
  _id: string;
  listingId: string;
  days: number;
  /** Integer poisha. */
  amount: number;
  status: "pending" | "paid" | "failed";
  paidAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  listing: {
    _id: string;
    title: string;
    isFeatured: boolean;
    featuredUntil: string | null;
  } | null;
}

export interface Promotion {
  id: string;
  listingId: string;
  title: string;
  days: number;
  /** Whole Taka. */
  amount: number;
  status: ApiPromotion["status"];
  createdAt: string;
  expiresAt: string | null;
  /** When the listing stops being featured, as the listing stands now. */
  featuredUntil: string | null;
}

export function toPromotion(input: ApiPromotion): Promotion {
  return {
    id: input._id,
    listingId: input.listingId,
    title: input.listing?.title ?? "Removed listing",
    days: input.days,
    amount: poishaToTaka(input.amount),
    status: input.status,
    createdAt: input.createdAt,
    expiresAt: input.expiresAt,
    featuredUntil: input.listing?.isFeatured ? input.listing.featuredUntil : null,
  };
}

export const promotionsService = {
  /** Records a pending promotion and returns where to pay for it. */
  async create(listingId: string, days: PromotionDays) {
    const data = await api.post<ApiPromotion & { gatewayUrl: string }>(
      endpoints.promotions.root,
      { listingId, days },
    );
    return { amount: poishaToTaka(data.amount), gatewayUrl: data.gatewayUrl };
  },

  async mine(limit: number, options?: ReadOptions): Promise<Promotion[]> {
    const { data } = await api.list<ApiPromotion>(endpoints.promotions.mine, {
      ...options,
      query: { limit },
    });
    return data.map(toPromotion);
  },

  async get(id: string, options?: ReadOptions): Promise<Promotion> {
    return toPromotion(
      await api.get<ApiPromotion>(endpoints.promotions.detail(id), options),
    );
  },
};
