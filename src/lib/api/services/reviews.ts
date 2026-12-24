import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PaginationQuery, RequestOptions } from "@/lib/api/types";
import { formatRelativeTime } from "@/lib/format";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/** Wire shape — docs/08 §9.3, §9.4. */
export interface ApiReview {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: { _id: string; name: string; profileImage?: string | null };
  seller: { _id: string; name: string; businessName?: string | null };
  listing?: { _id: string; title: string } | null;
}

/** What a testimonial card needs — docs/05 §4, section 6. */
export interface Testimonial {
  id: string;
  rating: number;
  comment: string;
  postedAgo: string;
  reviewerName: string;
  reviewerImage: string | null;
  sellerName: string;
}

export function toTestimonial(input: ApiReview): Testimonial {
  return {
    id: input._id,
    rating: input.rating,
    comment: input.comment,
    postedAgo: formatRelativeTime(input.createdAt),
    reviewerName: input.reviewer?.name ?? "A Grabit buyer",
    reviewerImage: input.reviewer?.profileImage ?? null,
    sellerName:
      input.seller?.businessName || input.seller?.name || "a Grabit seller",
  };
}

/**
 * Page size of a seller's review list. It lives here, not beside the list
 * component: a server component importing a value from a "use client" module
 * gets a client reference instead of the number.
 */
export const REVIEWS_PER_PAGE = 5;

export interface ReviewQuery extends PaginationQuery {
  rating?: number;
  sellerId?: string;
}

/** Aggregate block of `GET /reviews/seller/:id` — docs/08 §9.3. */
export interface ReviewSummaryData {
  average: number;
  count: number;
  distribution: Record<1 | 2 | 3 | 4 | 5, number>;
}

export function toReviewSummary(input: unknown): ReviewSummaryData | null {
  if (!input || typeof input !== "object") return null;
  const raw = input as Record<string, unknown>;
  if (typeof raw.average !== "number" || typeof raw.count !== "number") {
    return null;
  }

  const buckets = (raw.distribution ?? {}) as Record<string, unknown>;
  const bucket = (stars: number) => Number(buckets[String(stars)] ?? 0) || 0;

  return {
    average: raw.average,
    count: raw.count,
    distribution: {
      1: bucket(1),
      2: bucket(2),
      3: bucket(3),
      4: bucket(4),
      5: bucket(5),
    },
  };
}

/** A review the signed-in user wrote — `GET /reviews/my`, docs/08 §9.2. */
export interface OwnReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  listingTitle: string;
  sellerName: string;
}

export function toOwnReview(input: ApiReview): OwnReview {
  return {
    id: input._id,
    rating: input.rating,
    comment: input.comment,
    createdAt: input.createdAt,
    listingTitle: input.listing?.title ?? "Listing removed",
    sellerName:
      input.seller?.businessName || input.seller?.name || "a Grabit seller",
  };
}

export const reviewsService = {
  /** One review per delivered order; the server checks both (docs/08 §9.1). */
  async create(input: { orderId: string; rating: number; comment: string }) {
    await api.post(endpoints.reviews.root, input);
  },

  async mine(limit = 3, options?: ReadOptions): Promise<OwnReview[]> {
    const result = await api.list<ApiReview>(endpoints.reviews.mine, {
      ...options,
      query: { limit },
    });
    return result.data.map(toOwnReview);
  },

  /** One page of the signed-in user's own reviews, newest first. */
  async minePage(page: number, limit: number, options?: ReadOptions) {
    const result = await api.list<ApiReview>(endpoints.reviews.mine, {
      ...options,
      query: { page, limit },
    });

    return {
      reviews: result.data.map(toOwnReview),
      total: result.meta.total,
      totalPages: result.meta.totalPages,
    };
  },

  /** Allowed for 24 hours after posting; the server enforces it (docs/08 §9.6). */
  async update(id: string, input: { rating: number; comment: string }) {
    await api.patch(endpoints.reviews.detail(id), input);
  },

  async remove(id: string) {
    await api.delete(endpoints.reviews.detail(id));
  },

  /**
   * Home page testimonials. The endpoint returns an empty array rather than
   * an error when nothing qualifies (docs/08 §9.4), so an empty result is a
   * normal outcome and the section is omitted.
   */
  async testimonials(limit = 3, options?: ReadOptions): Promise<Testimonial[]> {
    const result = await api.list<ApiReview>(endpoints.reviews.testimonials, {
      ...options,
      query: { limit },
    });
    return result.data.map(toTestimonial);
  },

  /** One page of a seller's public reviews, newest first. */
  async bySeller(sellerId: string, query?: ReviewQuery, options?: ReadOptions) {
    const result = await api.list<ApiReview>(
      endpoints.reviews.bySeller(sellerId),
      { ...options, query: { ...query } },
    );

    return {
      reviews: result.data.map(toTestimonial),
      summary: toReviewSummary(result.summary),
      totalPages: result.meta.totalPages,
    };
  },
};
