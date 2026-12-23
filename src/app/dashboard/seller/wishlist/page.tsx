import type { Metadata } from "next";

import { WishlistView } from "@/components/wishlist/wishlist-view";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Wishlist",
};

export default async function SellerWishlistPage() {
  await requireRole("seller", "/dashboard/seller/wishlist");

  return <WishlistView />;
}
