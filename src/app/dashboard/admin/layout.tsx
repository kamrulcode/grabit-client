import type { ReactNode } from "react";

import { SidebarShell } from "@/components/dashboard/sidebar-shell";
import { requireRole } from "@/lib/auth-guard";

/** Admin segment guard around the sidebar shell (docs/05 §33). */
export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireRole("admin", "/dashboard/admin");

  return <SidebarShell user={user}>{children}</SidebarShell>;
}
