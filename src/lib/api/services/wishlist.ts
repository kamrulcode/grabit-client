import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { RequestOptions } from "@/lib/api/types";
import { formatRelativeTime, poishaToTaka } from "@/lib/format";
import type { Listing, ListingCondition, ListingStatus } from "@/types";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/** `GET /wishlist` — docs/08 §10. The owner is always the token's user. */
export interface ApiWishlistItem {
  _id: string;
  title: string;
  description: string;
  images: string[];
  /** Integer poisha. */
  price: number;
  condition: ListingCondition;
  location: string;
  status: ListingStatus | "active";
  isFeatured?: boolean;
  views?: number;
  unavailable?: boolean;
  category?: { name: string; slug: string } | null;
  seller?: { _id: string; name?: string; businessName?: string } | null;
  createdAt: string;
}

export interface WishlistItem {
  listing: Listing;
  /** Null while the listing can still be bought. */
  unavailable: "Sold" | "Under review" | "No longer available" | null;
}

export function toWishlistItem(input: ApiWishlistItem): WishlistItem {
  const status = input.status === "active" ? "approved" : input.status;

  return {
    unavailable: !input.unavailable
      ? null
      : status === "sold"
        ? "Sold"
        : // Editing a price sends a listing back for approval.
          status === "pending"
          ? "Under review"
          : "No longer available",
    listing: {
      id: input._id,
      title: input.title,
      description: input.description,
      image: input.images.find(Boolean) ?? "",
      imageAlt: input.title,
      price: poishaToTaka(input.price),
      condition: input.condition,
      location: input.location,
      status,
      isFeatured: input.isFeatured === true,
      views: input.views ?? 0,
      postedAgo: formatRelativeTime(input.createdAt),
      category: {
        name: input.category?.name ?? "Uncategorised",
        slug: input.category?.slug ?? "",
      },
      seller: {
        id: input.seller?._id ?? "",
        name: input.seller?.name ?? "Unknown seller",
        businessName: input.seller?.businessName,
        // The wishlist response carries no rating or seller status.
        ratingAvg: 0,
        ratingCount: 0,
        isVerified: false,
      },
    },
  };
}

export const wishlistService = {
  async list(options?: ReadOptions): Promise<WishlistItem[]> {
    const items = await api.get<ApiWishlistItem[]>(endpoints.wishlist.root, options);
    return items.map(toWishlistItem);
  },
  save: (listingId: string) => api.post(endpoints.wishlist.item(listingId)),
  remove: (listingId: string) => api.delete(endpoints.wishlist.item(listingId)),
};
