import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PaginationQuery, RequestOptions } from "@/lib/api/types";
import { poishaToTaka } from "@/lib/format";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/** docs/07 §3.4. */
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export const PAYMENT_STATUSES = ["unpaid", "paid", "failed", "refunded"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

/** Wire shape — docs/07 §3.4 and docs/08 §7. Money is integer poisha. */
export interface ApiOrder {
  _id: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  listingSnapshot?: { title?: string; image?: string; condition?: string };
  listing?: {
    _id?: string;
    title?: string;
    images?: string[];
    category?: { name?: string } | null;
  } | null;
  shippingAddress?: {
    fullName?: string;
    phone?: string;
    addressLine?: string;
    city?: string;
    postcode?: string;
    note?: string;
  };
  /** docs/08 §7.2 — the server's own view of what may happen next. */
  canReview?: boolean;
  canMarkDelivered?: boolean;
  buyerId?: string;
  sellerId?: string;
  buyer?: {
    name?: string;
    email?: string;
    phone?: string;
  } | null;
}

/** `summary` of `GET /orders/seller`; covers every order matching the filters. */
export interface ApiSalesSummary {
  /** Integer poisha. */
  totalRevenue?: number;
  pendingShipments?: number;
  deliveredCount?: number;
}

/**
 * `GET /orders/:id` populates the parties, payment and review (docs/08 §7.4).
 * The document gives no JSON for it, so these names follow docs/07; the server
 * has to match them.
 */
export interface ApiOrderDetail extends ApiOrder {
  seller?: {
    _id?: string;
    name?: string;
    businessName?: string;
    phone?: string;
    sellerStatus?: string;
    ratingAvg?: number;
    ratingCount?: number;
  } | null;
  payment?: {
    transactionId?: string;
    method?: string;
    status?: PaymentStatus | "pending";
    amount?: number;
    createdAt?: string;
  } | null;
  review?: { rating: number; comment: string; createdAt?: string } | null;
  timeline?: Partial<Record<TimelineKey, string>>;
  trackingNote?: string;
  cancelReason?: string;
  refundReason?: string;
}

export type TimelineKey =
  | "placedAt"
  | "paidAt"
  | "confirmedAt"
  | "shippedAt"
  | "deliveredAt"
  | "cancelledAt"
  | "refundedAt";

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
  canConfirmDelivery: boolean;
  canReview: boolean;
  /** Delivered and already reviewed. */
  reviewed: boolean;
  buyerId: string | null;
  sellerId: string | null;
  buyer: { name: string; email: string | null; phone: string | null } | null;
  /** Only a paid, confirmed order can be shipped (docs/08 §7.5). */
  canShip: boolean;
}

export interface OrderDetail extends Order {
  listingId: string | null;
  category: string | null;
  deliveryNote: string | null;
  trackingNote: string | null;
  seller: {
    name: string;
    phone: string | null;
    isVerified: boolean;
    ratingAvg: number;
    ratingCount: number;
  } | null;
  payment: {
    transactionId: string | null;
    method: string | null;
    /** Whole Taka. */
    amount: number | null;
    createdAt: string | null;
  } | null;
  review: { rating: number; comment: string } | null;
  timeline: Partial<Record<TimelineKey, string>>;
  closedReason: string | null;
}

export function toOrder(input: ApiOrder): Order {
  const address = input.shippingAddress;
  const cityLine = [address?.city, address?.postcode].filter(Boolean).join(" ");
  const delivered = input.status === "delivered";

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
    canConfirmDelivery: input.canMarkDelivered ?? input.status === "shipped",
    // Never guessed: without the flag we cannot tell whether a review exists.
    canReview: input.canReview ?? false,
    reviewed: delivered && input.canReview === false,
    buyerId: input.buyerId ?? null,
    sellerId: input.sellerId ?? null,
    buyer: input.buyer
      ? {
          name: input.buyer.name || "Grabit member",
          email: input.buyer.email || null,
          phone: input.buyer.phone || null,
        }
      : null,
    canShip: input.status === "confirmed" && input.paymentStatus === "paid",
  };
}

export function toOrderDetail(input: ApiOrderDetail): OrderDetail {
  const base = toOrder(input);
  const { seller, payment, review } = input;
  const delivered = input.status === "delivered";

  return {
    ...base,
    // The detail record carries the review itself, so `null` means none.
    canReview: input.canReview ?? (delivered && review === null),
    reviewed: Boolean(review) || base.reviewed,
    listingId: input.listing?._id ?? null,
    category: input.listing?.category?.name ?? null,
    deliveryNote: input.shippingAddress?.note || null,
    trackingNote: input.trackingNote || null,
    seller: seller
      ? {
          name: seller.businessName || seller.name || "Grabit seller",
          phone: seller.phone || null,
          isVerified: seller.sellerStatus === "approved",
          ratingAvg: seller.ratingAvg ?? 0,
          ratingCount: seller.ratingCount ?? 0,
        }
      : null,
    payment: payment
      ? {
          transactionId: payment.transactionId || null,
          method: payment.method || null,
          amount:
            typeof payment.amount === "number"
              ? poishaToTaka(payment.amount)
              : null,
          createdAt: payment.createdAt || null,
        }
      : null,
    review: review ? { rating: review.rating, comment: review.comment } : null,
    timeline: input.timeline ?? {},
    closedReason: input.refundReason || input.cancelReason || null,
  };
}

export interface OrderQuery extends PaginationQuery {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  /** Buyer's list only: orders with, or still waiting for, a review. */
  hasReview?: boolean;
}

/** What `POST /orders` takes besides the listing; the price is never sent. */
export interface ShippingAddressInput {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  postcode: string;
  note?: string;
}

export const ordersService = {
  /**
   * Starts a checkout and returns the order id. Asking again while the order
   * is unpaid returns the same one (docs/08 §7.1).
   */
  async create(listingId: string, shippingAddress: ShippingAddressInput) {
    const order = await api.post<ApiOrder>(endpoints.orders.root, {
      listingId,
      shippingAddress,
    });
    return order._id;
  },

  /** The signed-in buyer's own orders, newest first (docs/08 §7.2). */
  async mine(query?: OrderQuery, options?: ReadOptions) {
    const result = await api.list<ApiOrder>(endpoints.orders.mine, {
      ...options,
      query: { ...query },
    });

    return {
      orders: result.data.map(toOrder),
      total: result.meta.total,
      totalPages: result.meta.totalPages,
    };
  },

  /** Orders for the signed-in seller's listings (docs/08 §7.3). */
  async sales(query?: OrderQuery, options?: ReadOptions) {
    const result = await api.list<ApiOrder>(endpoints.orders.seller, {
      ...options,
      query: { ...query },
    });
    const summary = result.summary as ApiSalesSummary | undefined;

    return {
      orders: result.data.map(toOrder),
      total: result.meta.total,
      totalPages: result.meta.totalPages,
      summary: summary
        ? {
            /** Whole Taka. */
            paidTotal: poishaToTaka(summary.totalRevenue ?? 0),
            pendingShipments: summary.pendingShipments ?? 0,
            delivered: summary.deliveredCount ?? 0,
          }
        : null,
    };
  },

  async get(id: string, options?: ReadOptions): Promise<OrderDetail> {
    return toOrderDetail(
      await api.get<ApiOrderDetail>(endpoints.orders.detail(id), options),
    );
  },

  /** `confirmed` + paid → `shipped` (docs/08 §7.5). */
  async ship(id: string, trackingNote?: string): Promise<void> {
    await api.patch(endpoints.orders.ship(id), trackingNote ? { trackingNote } : {});
  },

  /** `shipped` → `delivered`; the server enforces it (docs/08 §7.6). */
  async confirmDelivery(id: string): Promise<void> {
    await api.patch(endpoints.orders.deliver(id));
  },
};
