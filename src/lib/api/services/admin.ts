import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { toSellerListing, type ApiSellerListing, type SellerListing } from "@/lib/api/services/listings";
import { toOrder, type ApiOrder, type Order } from "@/lib/api/services/orders";
import type { QueryParams, RequestOptions } from "@/lib/api/types";
import { poishaToTaka } from "@/lib/format";

/**
 * Admin-only reads and actions (docs/08). The shapes follow the Express
 * services; totals and counts are the server's, never summed here.
 */
type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

export interface Page<T> {
  rows: T[];
  total: number;
  totalPages: number;
}

async function page<A, T>(
  path: string,
  query: QueryParams,
  map: (input: A) => T,
  options?: ReadOptions,
) {
  const result = await api.list<A>(path, { ...options, query });

  return {
    rows: result.data.map(map),
    total: result.meta.total,
    totalPages: result.meta.totalPages,
    meta: result.meta as unknown as Record<string, unknown>,
    summary: result.summary,
  };
}

export type Role = "user" | "seller" | "admin";
export type AccountSellerStatus = "pending" | "approved" | "rejected" | "suspended";

export interface ApiUser {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  role: Role;
  sellerStatus?: AccountSellerStatus | null;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  createdAt?: string;
  orderCount?: number;
  stats?: {
    orderCount: number;
    /** Integer poisha. */
    totalSpent: number;
    listingCount: number;
    salesCount: number;
    reviewCount: number;
  };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  role: Role;
  sellerStatus: AccountSellerStatus | null;
  businessName: string | null;
  businessDescription: string | null;
  isBanned: boolean;
  createdAt: string | null;
  orderCount: number | null;
  /** Only on the single-account read. `totalSpent` is whole Taka. */
  stats: ApiUser["stats"] | null;
}

export function toAdminUser(input: ApiUser): AdminUser {
  return {
    id: input._id,
    name: input.name || "Unnamed account",
    email: input.email ?? "",
    phone: input.phone || null,
    address: input.address || null,
    role: input.role,
    sellerStatus: input.sellerStatus ?? null,
    businessName: input.businessName || null,
    businessDescription: input.businessDescription || null,
    isBanned: input.isBanned === true,
    createdAt: input.createdAt ?? null,
    orderCount: input.orderCount ?? input.stats?.orderCount ?? null,
    stats: input.stats
      ? { ...input.stats, totalSpent: poishaToTaka(input.stats.totalSpent) }
      : null,
  };
}

export type ReviewState = "pending" | "approved" | "rejected";

export interface ApiApplication {
  _id: string;
  businessName: string;
  businessDescription: string;
  status: ReviewState;
  source?: string;
  createdAt: string;
  reviewedAt?: string;
  rejectionReason?: string;
  /** Only on the single-application read. */
  nidOrDocument?: string;
  applicant?: { name?: string; email?: string } | null;
  previousApplications?: ApiApplication[];
}

export interface AdminApplication {
  id: string;
  businessName: string;
  businessDescription: string;
  status: ReviewState;
  source: string | null;
  createdAt: string;
  reviewedAt: string | null;
  rejectionReason: string | null;
  applicantName: string;
  applicantEmail: string | null;
  documentUrl: string | null;
  previous: AdminApplication[];
}

export function toAdminApplication(input: ApiApplication): AdminApplication {
  return {
    id: input._id,
    businessName: input.businessName || "No business name",
    businessDescription: input.businessDescription,
    status: input.status,
    source: input.source ?? null,
    createdAt: input.createdAt,
    reviewedAt: input.reviewedAt ?? null,
    rejectionReason: input.rejectionReason ?? null,
    applicantName: input.applicant?.name || "Unknown applicant",
    applicantEmail: input.applicant?.email ?? null,
    // It becomes a link an admin clicks, so only a web address is accepted.
    documentUrl: input.nidOrDocument?.startsWith("https://")
      ? input.nidOrDocument
      : null,
    previous: (input.previousApplications ?? []).map(toAdminApplication),
  };
}

export interface ApiAdminListing extends Omit<ApiSellerListing, "seller"> {
  isFeatured?: boolean;
  seller?: { _id: string; name?: string; businessName?: string } | null;
}

export interface AdminListing extends SellerListing {
  sellerName: string;
  isFeatured: boolean;
}

export function toAdminListing(input: ApiAdminListing): AdminListing {
  return {
    ...toSellerListing(input),
    sellerName: input.seller?.businessName || input.seller?.name || "Unknown seller",
    isFeatured: input.isFeatured === true,
  };
}

export interface ApiAdminCategory {
  _id: string;
  name: string;
  description?: string;
  isActive: boolean;
  /** Approved listings only. */
  listingCount?: number;
  createdAt?: string;
}

export interface AdminCategory {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  listingCount: number;
  createdAt: string | null;
}

export function toAdminCategory(input: ApiAdminCategory): AdminCategory {
  return {
    id: input._id,
    name: input.name,
    description: input.description ?? "",
    isActive: input.isActive,
    listingCount: input.listingCount ?? 0,
    createdAt: input.createdAt ?? null,
  };
}

export interface AdminOrder extends Order {
  sellerName: string | null;
}

export function toAdminOrder(
  input: ApiOrder & { seller?: { name?: string; businessName?: string } | null },
): AdminOrder {
  return {
    ...toOrder(input),
    sellerName: input.seller?.businessName || input.seller?.name || null,
  };
}

export type PaymentRecordStatus = "pending" | "paid" | "failed" | "refunded";

export interface ApiPayment {
  _id: string;
  transactionId: string;
  orderId: string;
  /** Integer poisha. */
  amount: number;
  method: string;
  status: PaymentRecordStatus;
  type: "payment" | "refund";
  createdAt: string;
  buyer?: { name?: string } | null;
  seller?: { name?: string; businessName?: string } | null;
}

export function toAdminPayment(input: ApiPayment) {
  return {
    id: input._id,
    transactionId: input.transactionId,
    orderId: input.orderId,
    amount: poishaToTaka(input.amount),
    method: input.method,
    status: input.status,
    type: input.type,
    createdAt: input.createdAt,
    buyerName: input.buyer?.name || "Unknown",
    sellerName: input.seller?.businessName || input.seller?.name || "Unknown",
  };
}
export type AdminPayment = ReturnType<typeof toAdminPayment>;

export interface ApiAdminReview {
  _id: string;
  orderId: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: { name?: string } | null;
  seller?: { name?: string; businessName?: string } | null;
  listing?: { _id: string; title: string } | null;
}

export function toAdminReview(input: ApiAdminReview) {
  return {
    id: input._id,
    orderId: input.orderId,
    rating: input.rating,
    comment: input.comment,
    createdAt: input.createdAt,
    reviewerName: input.reviewer?.name || "Unknown",
    sellerName: input.seller?.businessName || input.seller?.name || "Unknown",
    listingId: input.listing?._id ?? null,
    listingTitle: input.listing?.title ?? "Listing removed",
  };
}
export type AdminReview = ReturnType<typeof toAdminReview>;

export const adminService = {
  users: (query: QueryParams, options?: ReadOptions) =>
    page(endpoints.users.list, query, toAdminUser, options),
  async user(id: string, options?: ReadOptions) {
    return toAdminUser(await api.get<ApiUser>(endpoints.users.detail(id), options));
  },
  ban: (id: string) => api.patch(endpoints.users.ban(id)),
  unban: (id: string) => api.patch(endpoints.users.unban(id)),
  suspend: (id: string) => api.patch(endpoints.users.suspend(id)),
  promote: (id: string, body: { businessName?: string; businessDescription?: string }) =>
    api.patch(endpoints.users.promoteToSeller(id), body),

  applications: (query: QueryParams, options?: ReadOptions) =>
    page(endpoints.sellerApplications.root, query, toAdminApplication, options),
  async application(id: string, options?: ReadOptions) {
    return toAdminApplication(
      await api.get<ApiApplication>(endpoints.sellerApplications.detail(id), options),
    );
  },
  approveApplication: (id: string) => api.patch(endpoints.sellerApplications.approve(id)),
  rejectApplication: (id: string, reason: string) =>
    api.patch(endpoints.sellerApplications.reject(id), { reason }),

  async listings(query: QueryParams, options?: ReadOptions) {
    const result = await page(endpoints.listings.adminAll, query, toAdminListing, options);
    return {
      ...result,
      statusCounts: (result.meta.statusCounts ?? {}) as Partial<Record<string, number>>,
    };
  },
  async listing(id: string, options?: ReadOptions) {
    return toAdminListing(
      await api.get<ApiAdminListing>(endpoints.listings.detail(id), options),
    );
  },

  /**
   * The admin list has no `isActive` filter; the public list does, and takes
   * `false` as well.
   */
  categories(query: QueryParams, options?: ReadOptions) {
    const { isActive, ...rest } = query;
    return page(
      isActive ? endpoints.categories.root : endpoints.categories.adminAll,
      isActive ? query : rest,
      toAdminCategory,
      options,
    );
  },

  async orders(query: QueryParams, options?: ReadOptions) {
    const result = await page(endpoints.orders.root, query, toAdminOrder, options);
    const value = result.summary?.totalValue;
    return {
      ...result,
      /** Whole Taka of the paid orders matching the filters. */
      totalValue: typeof value === "number" ? poishaToTaka(value) : null,
    };
  },
  refund: (id: string, reason: string) => api.patch(endpoints.orders.refund(id), { reason }),
  cancelOrder: (id: string, reason?: string) =>
    api.patch(endpoints.orders.cancel(id), reason ? { reason } : {}),

  async payments(query: QueryParams, options?: ReadOptions) {
    const result = await page(endpoints.payments.root, query, toAdminPayment, options);
    const taka = (key: string) => {
      const value = result.summary?.[key];
      return typeof value === "number" ? poishaToTaka(value) : null;
    };
    return {
      ...result,
      totals: {
        paid: taka("totalPaid"),
        refunded: taka("totalRefunded"),
        net: taka("netRevenue"),
      },
    };
  },

  reviews: (query: QueryParams, options?: ReadOptions) =>
    page(endpoints.reviews.root, query, toAdminReview, options),
  deleteReview: (id: string) => api.delete(endpoints.reviews.detail(id)),
};
