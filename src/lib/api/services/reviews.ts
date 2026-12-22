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

export interface ReviewQuery extends PaginationQuery {
  rating?: number;
  sellerId?: string;
}

export const reviewsService = {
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

  /** Public reviews for one seller, used by the listing detail page later. */
  bySeller(sellerId: string, query?: ReviewQuery, options?: ReadOptions) {
    return api.list<ApiReview>(endpoints.reviews.bySeller(sellerId), {
      ...options,
      query: { ...query },
    });
  },
};
