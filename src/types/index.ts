/**
 * Shared domain types for Grabit.
 *
 * These mirror the collections documented in `docs/07-database-design.md`.
 * Only the fields the homepage actually renders are modelled for now;
 * the full shapes arrive with the API integration.
 */

export type ListingCondition = "new" | "like-new" | "used" | "refurbished";

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold";

/** Money is handled in whole Taka on the client; the API exposes poisha. */
export type Taka = number;

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  /** Short line shown under the category name. */
  description: string;
  /** Approved listings currently in this category. */
  listingCount: number;
  image?: string;
  isActive?: boolean;
}

export interface SellerSummary {
  id: string;
  name: string;
  businessName?: string;
  /** Average review rating, 0–5. */
  ratingAvg: number;
  ratingCount: number;
  /** True only when sellerStatus === "approved". */
  isVerified: boolean;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  price: Taka;
  condition: ListingCondition;
  location: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  postedAgo: string;
  category: Pick<CategorySummary, "name" | "slug">;
  seller: SellerSummary;
}

export interface ListingDetail extends Listing {
  /** Every photo, cover first. `image` is the cover. */
  images: string[];
  /** ISO timestamp. */
  createdAt: string;
  categoryId: string;
  sellerImage: string | null;
  /** ISO timestamp; null when the API does not send it. */
  sellerSince: string | null;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}
