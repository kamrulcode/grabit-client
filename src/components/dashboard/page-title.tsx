"use client";

import { usePathname } from "next/navigation";

import { BUYER_NAV, isDashboardItemActive } from "@/lib/dashboard/nav";

export function DashboardPageTitle() {
  const pathname = usePathname();
  const current = BUYER_NAV.find(
    (item) => item.href && isDashboardItemActive(item.href, pathname),
  );

  return (
    <h1 className="truncate font-display text-xl font-bold text-ink">
      {current?.label ?? "Dashboard"}
    </h1>
  );
}
