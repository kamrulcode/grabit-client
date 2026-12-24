import {
  Bell,
  ClipboardList,
  CreditCard,
  Heart,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Package,
  PlusCircle,
  Receipt,
  ShoppingBag,
  Tags,
  Users,
  Settings,
  Star,
  Store,
  type LucideIcon,
} from "lucide-react";

export interface DashboardNavItem {
  label: string;
  icon: LucideIcon;
  href: string;
}

/** Buyer sidebar — docs/05 §17. */
export const BUYER_NAV: DashboardNavItem[] = [
  { label: "Overview", icon: LayoutDashboard, href: "/dashboard/user" },
  { label: "My orders", icon: ClipboardList, href: "/dashboard/user/orders" },
  { label: "My reviews", icon: Star, href: "/dashboard/user/reviews" },
  { label: "Messages", icon: MessageSquare, href: "/dashboard/user/messages" },
  { label: "Wishlist", icon: Heart, href: "/dashboard/user/wishlist" },
  { label: "Notifications", icon: Bell, href: "/dashboard/user/notifications" },
  { label: "Become a seller", icon: Store, href: "/dashboard/user/become-seller" },
  { label: "Profile settings", icon: Settings, href: "/dashboard/user/profile" },
];

/** Seller sidebar — docs/05 §24. */
export const SELLER_NAV: DashboardNavItem[] = [
  { label: "Overview", icon: LayoutDashboard, href: "/dashboard/seller" },
  { label: "My listings", icon: Package, href: "/dashboard/seller/listings" },
  { label: "Create listing", icon: PlusCircle, href: "/dashboard/seller/listings/create" },
  { label: "Promotions", icon: Megaphone, href: "/dashboard/seller/promotions" },
  { label: "My sales", icon: Receipt, href: "/dashboard/seller/sales" },
  { label: "My purchases", icon: ShoppingBag, href: "/dashboard/seller/purchases" },
  { label: "Messages", icon: MessageSquare, href: "/dashboard/seller/messages" },
  { label: "Wishlist", icon: Heart, href: "/dashboard/seller/wishlist" },
  { label: "Notifications", icon: Bell, href: "/dashboard/seller/notifications" },
  { label: "Profile settings", icon: Settings, href: "/dashboard/seller/profile" },
];

/** Admin sidebar — docs/05 §33. */
export const ADMIN_NAV: DashboardNavItem[] = [
  { label: "Overview", icon: LayoutDashboard, href: "/dashboard/admin" },
  { label: "Users", icon: Users, href: "/dashboard/admin/users" },
  { label: "Sellers", icon: Store, href: "/dashboard/admin/sellers" },
  { label: "Listings", icon: Package, href: "/dashboard/admin/listings" },
  { label: "Categories", icon: Tags, href: "/dashboard/admin/categories" },
  { label: "Orders", icon: Receipt, href: "/dashboard/admin/orders" },
  { label: "Transactions", icon: CreditCard, href: "/dashboard/admin/transactions" },
  { label: "Reviews", icon: Star, href: "/dashboard/admin/reviews" },
  { label: "Notifications", icon: Bell, href: "/dashboard/admin/notifications" },
];

export function dashboardNavFor(pathname: string): DashboardNavItem[] {
  if (pathname.startsWith("/dashboard/admin")) return ADMIN_NAV;
  return pathname.startsWith("/dashboard/seller") ? SELLER_NAV : BUYER_NAV;
}

/**
 * The most specific item covering this page. A section stays current on its
 * sub-pages; an overview (`/dashboard/x`) only on itself.
 */
export function activeDashboardItem(
  items: DashboardNavItem[],
  pathname: string,
): DashboardNavItem | undefined {
  return items
    .filter(
      ({ href }) =>
        pathname === href ||
        (href.split("/").length > 3 && pathname.startsWith(`${href}/`)),
    )
    .sort((a, b) => b.href.length - a.href.length)[0];
}
