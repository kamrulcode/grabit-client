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
