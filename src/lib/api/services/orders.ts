import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PaginationQuery, RequestOptions } from "@/lib/api/types";
import { poishaToTaka } from "@/lib/format";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/** docs/07 §3.4. */
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

/** Wire shape — docs/07 §3.4 and docs/08 §7. Money is integer poisha. */
export interface ApiOrder {
  _id: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  listingSnapshot?: { title?: string; image?: string; condition?: string };
  listing?: { title?: string; images?: string[] } | null;
  shippingAddress?: {
    fullName?: string;
    phone?: string;
    addressLine?: string;
    city?: string;
    postcode?: string;
  };
}

export interface Order {
  id: string;
  title: string;
  image: string | null;
  condition: string | null;
  /** Whole Taka. */
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  /** Lines ready to print; empty when the API sends no address. */
  shipTo: string[];
}

export function toOrder(input: ApiOrder): Order {
  const address = input.shippingAddress;
  const cityLine = [address?.city, address?.postcode].filter(Boolean).join(" ");

  return {
    id: input._id,
    // The snapshot wins: it is what was bought, even if the listing changed
    // or was removed since (docs/07 §3.4).
    title:
      input.listingSnapshot?.title ?? input.listing?.title ?? "Listing removed",
    image: input.listingSnapshot?.image ?? input.listing?.images?.[0] ?? null,
    condition: input.listingSnapshot?.condition ?? null,
    amount: poishaToTaka(input.amount),
    status: input.status,
    paymentStatus: input.paymentStatus,
    createdAt: input.createdAt,
    shipTo: [
      address?.fullName,
      address?.addressLine,
      cityLine,
      address?.phone,
    ].filter((line): line is string => Boolean(line)),
  };
}

export const ordersService = {
  /** The signed-in buyer's own orders, newest first (docs/08 §7.2). */
  async mine(query?: PaginationQuery, options?: ReadOptions): Promise<Order[]> {
    const result = await api.list<ApiOrder>(endpoints.orders.mine, {
      ...options,
      query: { ...query },
    });
    return result.data.map(toOrder);
  },
};
