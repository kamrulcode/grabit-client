import type { Metadata } from "next";

import { WishlistView } from "@/components/wishlist/wishlist-view";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Wishlist",
};

export default async function BuyerWishlistPage() {
  await requireRole("user", "/dashboard/user/wishlist");

  return <WishlistView />;
}
