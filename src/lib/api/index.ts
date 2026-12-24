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
  toOwnReview,
  toReviewSummary,
  toTestimonial,
} from "@/lib/api/services/reviews";
export type {
  ApiReview,
  OwnReview,
  ReviewQuery,
  ReviewSummaryData,
  Testimonial,
} from "@/lib/api/services/reviews";

export { usersService, toUserProfile } from "@/lib/api/services/users";
export type {
  ApiProfile,
  ProfileUpdate,
  UserProfile,
} from "@/lib/api/services/users";

export {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  ordersService,
  toOrder,
  toOrderDetail,
} from "@/lib/api/services/orders";
export type {
  ApiOrder,
  ApiOrderDetail,
  Order,
  OrderDetail,
  OrderQuery,
  OrderStatus,
  PaymentStatus,
} from "@/lib/api/services/orders";

export { paymentsService } from "@/lib/api/services/payments";

export { analyticsService, toBuyerStats } from "@/lib/api/services/analytics";
export type { ApiBuyerAnalytics, BuyerStats } from "@/lib/api/services/analytics";
export type {
  AdminSummary,
  AdminTrends,
  ApplicationStats,
  CategoryStat,
} from "@/lib/api/services/analytics";

export { notificationsService, toNotification } from "@/lib/api/services/notifications";
export type { ApiNotification, Notification } from "@/lib/api/services/notifications";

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

export {
  sellerApplicationsService,
  toSellerApplication,
} from "@/lib/api/services/seller-applications";
export type {
  ApiSellerApplication,
  ApplicationStatus,
  SellerApplication,
  SellerApplicationInput,
} from "@/lib/api/services/seller-applications";

export { uploadsService } from "@/lib/api/services/uploads";

export { toSellerListing } from "@/lib/api/services/listings";
export type {
  ApiSellerListing,
  ListingCounts,
  SellerListing,
  SellerListingQuery,
} from "@/lib/api/services/listings";
export type { UploadedImage } from "@/lib/api/services/uploads";

export { adminService } from "@/lib/api/services/admin";
export type {
  AdminApplication,
  AdminCategory,
  AdminListing,
  AdminOrder,
  AdminPayment,
  AdminReview,
  AdminUser,
  Page,
} from "@/lib/api/services/admin";

export { assistantService, assistantFallback } from "@/lib/api/services/assistant";
export type {
  AssistantAnswer,
  AssistantListing,
  AssistantTurn,
} from "@/lib/api/services/assistant";

export { wishlistService } from "@/lib/api/services/wishlist";
export type { WishlistItem } from "@/lib/api/services/wishlist";

export {
  messagesService,
  toMessage,
  MESSAGE_MAX_LENGTH,
} from "@/lib/api/services/messages";
export type {
  ApiMessage,
  Conversation,
  Message,
} from "@/lib/api/services/messages";

export { promotionsService, PROMOTION_PLANS } from "@/lib/api/services/promotions";
export type { Promotion, PromotionDays } from "@/lib/api/services/promotions";
