import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PaginatedResult, PaginationQuery, RequestOptions } from "@/lib/api/types";
import { formatRelativeTime, poishaToTaka } from "@/lib/format";

import type {
  Listing,
  ListingCondition,
  ListingDetail,
  ListingStatus,
} from "@/types";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/** The wire shape, exactly as docs/08 §6.1 documents it. */
export interface ApiListing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  /** Integer poisha. */
  price: number;
  priceFormatted?: string;
  condition: ListingCondition;
  location: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  category: { _id: string; name: string; slug: string };
  seller: {
    _id: string;
    name: string;
    businessName?: string;
    ratingAvg?: number;
    ratingCount?: number;
    sellerStatus?: string;
    profileImage?: string | null;
    createdAt?: string;
  };
}

/** Filters accepted by `GET /listings` — Challenge 2, docs/08 §6.1. */
export interface ListingQuery extends PaginationQuery {
  category?: string;
  /** Whole Taka; the API converts to poisha server-side. */
  minPrice?: number;
  maxPrice?: number;
  /** Repeatable — serialised as `?condition=used&condition=like-new`. */
  condition?: ListingCondition[];
  location?: string;
  sort?: "price-asc" | "price-desc" | "newest" | "popular";
  isFeatured?: boolean;
  sellerId?: string;
  exclude?: string;
}

export interface CreateListingInput {
  title: string;
  description: string;
  images: string[];
  /** Whole Taka. */
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
}

/**
 * Maps the wire shape onto the UI's `Listing`.
 *
 * `isVerified` is derived rather than returned: public listing queries only
 * ever include approved sellers (docs/08 §6.1), so absent an explicit
 * `sellerStatus` the seller is verified by construction.
 */
export function toListing(input: ApiListing): Listing {
  return {
    id: input._id,
    title: input.title,
    description: input.description,
    image: input.images[0] ?? "",
    imageAlt: `${input.title} — ${input.condition}, ${input.category.name}`,
    price: poishaToTaka(input.price),
    condition: input.condition,
    location: input.location,
    status: input.status,
    isFeatured: input.isFeatured,
    views: input.views,
    postedAgo: formatRelativeTime(input.createdAt),
    category: { name: input.category.name, slug: input.category.slug },
    seller: {
      id: input.seller._id,
      name: input.seller.name,
      businessName: input.seller.businessName,
      ratingAvg: input.seller.ratingAvg ?? 0,
      ratingCount: input.seller.ratingCount ?? 0,
      isVerified: input.seller.sellerStatus
        ? input.seller.sellerStatus === "approved"
        : true,
    },
  };
}

export function toListingDetail(input: ApiListing): ListingDetail {
  return {
    ...toListing(input),
    images: input.images.filter(Boolean),
    createdAt: input.createdAt,
    categoryId: input.category._id,
    sellerImage: input.seller.profileImage ?? null,
    sellerSince: input.seller.createdAt ?? null,
  };
}

async function mapList(
  result: PaginatedResult<ApiListing>,
): Promise<PaginatedResult<Listing>> {
  return { ...result, data: result.data.map(toListing) };
}

export const listingsService = {
  /** Public browse — search, filter, sort, paginate. */
  async browse(
    query?: ListingQuery,
    options?: ReadOptions,
  ): Promise<PaginatedResult<Listing>> {
    return mapList(
      await api.list<ApiListing>(endpoints.listings.root, {
        ...options,
        query: { ...query },
      }),
    );
  },

  /** Home page featured strip. */
  featured(limit = 8, options?: ReadOptions) {
    return this.browse({ isFeatured: true, limit }, options);
  },

  /** Single listing. Also increments `views` server-side. */
  async get(id: string, options?: ReadOptions): Promise<ListingDetail> {
    return toListingDetail(
      await api.get<ApiListing>(endpoints.listings.detail(id), options),
    );
  },

  /** Distinct locations, for the browse filter. */
  locations(options?: ReadOptions) {
    return api.get<string[]>(endpoints.listings.locations, options);
  },

  /** The signed-in seller's own listings. */
  async mine(
    query?: ListingQuery,
    options?: ReadOptions,
  ): Promise<PaginatedResult<Listing>> {
    return mapList(
      await api.list<ApiListing>(endpoints.listings.mine, {
        ...options,
        query: { ...query },
      }),
    );
  },

  create(payload: CreateListingInput) {
    return api.post<ApiListing>(endpoints.listings.root, payload);
  },

  update(id: string, payload: Partial<CreateListingInput>) {
    return api.patch<ApiListing>(endpoints.listings.detail(id), payload);
  },

  /** Soft delete — docs/08 §6.6. */
  remove(id: string) {
    return api.delete(endpoints.listings.detail(id));
  },

  // Admin moderation
  approve: (id: string) => api.patch<ApiListing>(endpoints.listings.approve(id)),
  reject: (id: string, reason: string) =>
    api.patch<ApiListing>(endpoints.listings.reject(id), { reason }),
  setFeatured: (id: string, isFeatured: boolean) =>
    api.patch<ApiListing>(endpoints.listings.feature(id), { isFeatured }),
};
