import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { SidebarShell } from "@/components/dashboard/sidebar-shell";
import { getSessionUser, requireRole } from "@/lib/auth-guard";

/** Buyer segment guard around the sidebar shell (docs/05 §17). */
export default async function BuyerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Approval turns a buyer into a seller, so their application page hands
  // them on rather than refusing them (docs/05 §23).
  const path = (await headers()).get("x-pathname");
  if (
    path?.startsWith("/dashboard/user/become-seller") &&
    (await getSessionUser())?.role === "seller"
  ) {
    redirect("/dashboard/seller");
  }

  // Order emails use the buyer's address even when a seller was the buyer.
  const order = path?.match(/^\/dashboard\/user\/orders\/([a-f\d]{24})/i)?.[1];
  if (order && (await getSessionUser())?.role === "seller") {
    redirect(`/dashboard/orders/${order}`);
  }

  const user = await requireRole("user", "/dashboard/user");

  return <SidebarShell user={user}>{children}</SidebarShell>;
}
