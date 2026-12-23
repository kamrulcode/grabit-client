/**
 * Every API path in one place, mirroring docs/08-api-documentation.md §16.
 *
 * Keeping paths here rather than inline in services means a backend rename is
 * a single-file change, and it makes the still-unimplemented surface visible.
 */

export const endpoints = {
  users: {
    me: "/users/me",
    list: "/users",
    detail: (id: string) => `/users/${id}`,
    ban: (id: string) => `/users/${id}/ban`,
    unban: (id: string) => `/users/${id}/unban`,
    promoteToSeller: (id: string) => `/users/${id}/promote-to-seller`,
    suspend: (id: string) => `/users/${id}/suspend`,
  },

  sellerApplications: {
    root: "/seller-applications",
    mine: "/seller-applications/me",
    detail: (id: string) => `/seller-applications/${id}`,
    approve: (id: string) => `/seller-applications/${id}/approve`,
    reject: (id: string) => `/seller-applications/${id}/reject`,
  },

  categories: {
    root: "/categories",
    detail: (idOrSlug: string) => `/categories/${idOrSlug}`,
    adminAll: "/categories/admin/all",
  },

  listings: {
    root: "/listings",
    detail: (id: string) => `/listings/${id}`,
    locations: "/listings/locations",
    mine: "/listings/my",
    myCounts: "/listings/my/counts",
    adminAll: "/listings/admin/all",
    approve: (id: string) => `/listings/${id}/approve`,
    reject: (id: string) => `/listings/${id}/reject`,
    feature: (id: string) => `/listings/${id}/feature`,
  },

  orders: {
    root: "/orders",
    mine: "/orders/my",
    seller: "/orders/seller",
    detail: (id: string) => `/orders/${id}`,
    ship: (id: string) => `/orders/${id}/ship`,
    deliver: (id: string) => `/orders/${id}/deliver`,
    cancel: (id: string) => `/orders/${id}/cancel`,
    refund: (id: string) => `/orders/${id}/refund`,
  },

  payments: {
    root: "/payments",
    init: "/payments/init",
    receiptPdf: (orderId: string) => `/payments/receipt/${orderId}/pdf`,
  },

  promotions: {
    root: "/promotions",
    mine: "/promotions/my",
    detail: (id: string) => `/promotions/${id}`,
  },

  reviews: {
    root: "/reviews",
    mine: "/reviews/my",
    bySeller: (sellerId: string) => `/reviews/seller/${sellerId}`,
    testimonials: "/reviews/testimonials",
    detail: (id: string) => `/reviews/${id}`,
  },

  wishlist: {
    root: "/wishlist",
    item: (listingId: string) => `/wishlist/${listingId}`,
    check: (listingId: string) => `/wishlist/check/${listingId}`,
  },

  conversations: {
    root: "/conversations",
    item: (id: string) => `/conversations/${id}`,
    messages: (id: string) => `/conversations/${id}/messages`,
    read: (id: string) => `/conversations/${id}/read`,
    unreadCount: "/conversations/unread-count",
  },

  notifications: {
    root: "/notifications",
    unreadCount: "/notifications/unread-count",
    read: (id: string) => `/notifications/${id}/read`,
    readAll: "/notifications/read-all",
  },

  analytics: {
    buyer: "/analytics/buyer",
    seller: "/analytics/seller",
    admin: "/analytics/admin",
    adminTrends: "/analytics/admin/trends",
    adminCategories: "/analytics/admin/categories",
    adminRevenue: "/analytics/admin/revenue",
    adminApplications: "/analytics/admin/seller-applications",
    public: "/analytics/public",
  },

  ai: {
    chat: "/ai/chat",
    health: "/ai/health",
  },

  uploads: {
    avatar: "/uploads/avatar",
    listingImages: "/uploads/listing-images",
    document: "/uploads/document",
    remove: (publicId: string) => `/uploads/${encodeURIComponent(publicId)}`,
  },
} as const;
