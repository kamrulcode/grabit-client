import {
  ClipboardList,
  Heart,
  LayoutDashboard,
  Settings,
  Star,
  Store,
  type LucideIcon,
} from "lucide-react";

export interface DashboardNavItem {
  label: string;
  icon: LucideIcon;
  /** Omitted while the page does not exist, so nothing links to a 404. */
  href?: string;
}

/** A section stays current on its sub-pages; the overview only on itself. */
export function isDashboardItemActive(href: string, pathname: string) {
  return (
    pathname === href ||
    (href.split("/").length > 3 && pathname.startsWith(`${href}/`))
  );
}

/** Buyer sidebar — docs/05 §17. */
export const BUYER_NAV: DashboardNavItem[] = [
  { label: "Overview", icon: LayoutDashboard, href: "/dashboard/user" },
  { label: "My orders", icon: ClipboardList, href: "/dashboard/user/orders" },
  { label: "My reviews", icon: Star },
  { label: "Wishlist", icon: Heart },
  { label: "Become a seller", icon: Store, href: "/dashboard/user/become-seller" },
  { label: "Profile settings", icon: Settings },
];
