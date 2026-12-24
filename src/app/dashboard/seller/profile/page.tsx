import type { Metadata } from "next";

import { ProfileSettings } from "@/components/profile/profile-settings";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Profile settings",
};

/** Seller profile — docs/05 §32. The layout gates unapproved sellers. */
export default async function SellerProfilePage() {
  await requireRole("seller", "/dashboard/seller/profile");

  return <ProfileSettings role="seller" />;
}
