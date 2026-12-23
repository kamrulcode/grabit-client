"use client";

import { usePathname } from "next/navigation";

import { activeDashboardItem, dashboardNavFor } from "@/lib/dashboard/nav";

export function DashboardPageTitle() {
  const pathname = usePathname();
  const current = activeDashboardItem(dashboardNavFor(pathname), pathname);

  return (
    <h1 className="truncate font-display text-xl font-bold text-ink">
      {current?.label ?? "Dashboard"}
    </h1>
  );
}
