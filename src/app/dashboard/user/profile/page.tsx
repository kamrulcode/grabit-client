import type { Metadata } from "next";

import { ProfileSettings } from "@/components/profile/profile-settings";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Profile settings",
};

/** Buyer profile — docs/05 §24. */
export default async function BuyerProfilePage() {
  await requireRole("user", "/dashboard/user/profile");

  return <ProfileSettings role="user" />;
}
