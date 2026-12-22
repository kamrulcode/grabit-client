import type { ReactNode } from "react";

import { BasicDashboardShell } from "@/components/dashboard/basic-shell";
import { requireRole } from "@/lib/auth-guard";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRole("admin", "/dashboard/admin");

  return <BasicDashboardShell roleLabel="Admin">{children}</BasicDashboardShell>;
}
