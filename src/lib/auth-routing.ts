/**
 * Where a signed-in account belongs after authenticating (docs/09 §5.1).
 *
 * Kept in one place so login, registration and the /dashboard router agree,
 * and so the destinations flip to the real role dashboards in a single edit
 * once docs/15 Phase 3 builds them.
 */

export type UserRole = "admin" | "user" | "seller";

export interface SessionUserLike {
  role?: string | null;
  sellerStatus?: string | null;
  isBanned?: boolean | null;
}

/** Role-specific dashboard path. */
export function dashboardPathFor(user: SessionUserLike): string {
  switch (user.role) {
    case "admin":
      return "/dashboard/admin";
    case "seller":
      // Pending and rejected sellers land on the same route — the seller
      // dashboard renders the status gate instead of the dashboard itself.
      return "/dashboard/seller";
    default:
      return "/dashboard/user";
  }
}

/**
 * Only same-origin paths are honoured, so `?next=` cannot be used as an
 * open redirect to another site (docs/14 §11).
 */
export function safeNextPath(next: string | null | undefined): string | null {
  if (!next) return null;
  if (!next.startsWith("/")) return null;
  // `//evil.com` and `/\evil.com` are protocol-relative URLs, not local paths.
  if (next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

/** Final destination after a successful sign-in or sign-up. */
export function postAuthDestination(
  user: SessionUserLike,
  next?: string | null,
): string {
  return safeNextPath(next) ?? "/dashboard";
}

export type AccountMenuItemId =
  | "dashboard"
  | "listings"
  | "orders"
  | "notifications"
  | "profile";

export interface AccountMenuItem {
  id: AccountMenuItemId;
  label: string;
  href: string;
}

/**
 * The avatar dropdown's contents — docs/04 §6.6:
 * Dashboard (role-specific) · My Listings (sellers only) · My Orders ·
 * Profile Settings · Log out. Sign-out is an action, not a link, so the
 * component renders it separately.
 *
 * Every entry is role-resolved here rather than in JSX, so the navbar and
 * the mobile drawer cannot drift apart.
 */
export function accountMenuFor(user: SessionUserLike): AccountMenuItem[] {
  const items: AccountMenuItem[] = [
    { id: "dashboard", label: "Dashboard", href: dashboardPathFor(user) },
  ];

  if (user.role === "seller") {
    // Sellers only. A pending seller still sees the link; the route itself
    // renders the status gate, which is a clearer answer than hiding it.
    items.push({
      id: "listings",
      label: "My listings",
      href: "/dashboard/seller/listings",
    });
  }

  if (user.role === "admin") {
    items.push({ id: "orders", label: "All orders", href: "/dashboard/admin/orders" });
  } else {
    items.push({
      id: "orders",
      label: user.role === "seller" ? "My purchases" : "My orders",
      href:
        user.role === "seller"
          ? "/dashboard/seller/purchases"
          : "/dashboard/user/orders",
    });
  }

  const area = user.role === "admin" || user.role === "seller" ? user.role : "user";
  items.push({
    id: "notifications",
    label: "Notifications",
    href: `/dashboard/${area}/notifications`,
  });

  // Admins have no profile page (docs/05 §33).
  if (area !== "admin") {
    items.push({
      id: "profile",
      label: "Profile settings",
      href: `/dashboard/${area}/profile`,
    });
  }

  return items;
}
