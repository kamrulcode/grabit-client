import { Suspense } from "react";
import type { Metadata } from "next";

import {
  SellerApplication,
  SellerApplicationSkeleton,
} from "@/components/seller/seller-application";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Become a seller",
};

/** The same application inside the dashboard — docs/05 §23. */
export default async function DashboardBecomeSellerPage({
  searchParams,
}: PageProps<"/dashboard/user/become-seller">) {
  const user = await requireRole("user", "/dashboard/user/become-seller");
  const reapply = (await searchParams).reapply === "1";

  return (
    <Suspense fallback={<SellerApplicationSkeleton />}>
      <SellerApplication user={user} reapply={reapply} />
    </Suspense>
  );
}
