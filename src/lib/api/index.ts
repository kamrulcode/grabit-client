/**
 * Public surface of the API layer.
 *
 *   import { api, listingsService, ApiError, toUserMessage } from "@/lib/api";
 *
 * Nothing outside this folder should call `fetch` against the Grabit API.
 */

export { api, apiFetch, apiList, apiRequest, toQueryString } from "@/lib/api/client";
export { ApiError, isApiError, toUserMessage } from "@/lib/api/errors";
export { endpoints } from "@/lib/api/endpoints";

export {
  clearAccessToken,
  getAccessToken,
  setSessionExpiredHandler,
  setTokenProvider,
} from "@/lib/api/token";

export { createResourceService } from "@/lib/api/services/resource";
export type { ResourceService } from "@/lib/api/services/resource";

export { categoriesService, toCategorySummary } from "@/lib/api/services/categories";
export type {
  ApiCategory,
  CategoryInput,
  CategoryQuery,
} from "@/lib/api/services/categories";

export {
  reviewsService,
  toReviewSummary,
  toTestimonial,
} from "@/lib/api/services/reviews";
export type {
  ApiReview,
  ReviewQuery,
  ReviewSummaryData,
  Testimonial,
} from "@/lib/api/services/reviews";

export { listingsService, toListing, toListingDetail } from "@/lib/api/services/listings";
export type {
  ApiListing,
  CreateListingInput,
  ListingQuery,
} from "@/lib/api/services/listings";

export type {
  ApiEnvelope,
  ApiErrorEnvelope,
  ApiFieldError,
  ApiMeta,
  ApiResult,
  ApiSuccessEnvelope,
  HttpMethod,
  PaginatedResult,
  PaginationQuery,
  QueryParams,
  RequestOptions,
} from "@/lib/api/types";
