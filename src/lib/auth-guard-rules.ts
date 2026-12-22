/**
 * The route guard matrix from docs/05 §3, as pure functions.
 *
 * Kept free of `next/headers` and `redirect()` so the whole matrix can be
 * unit-tested without a database or a request — the guards in
 * `lib/auth-guard.ts` only translate these decisions into redirects.
 */

export type UserRole = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected" | "suspended";

export interface GuardUser {
  role: UserRole;
  sellerStatus: SellerStatus | null;
  isBanned: boolean;
}

export type AccessDecision =
  | { type: "allow" }
  | { type: "redirect"; to: string; because: AccessReason };

export type AccessReason =
  | "no-session"
  | "banned"
  | "wrong-role";

/** `?next=` round-trip so signing in returns the visitor where they asked. */
export function loginRedirect(pathname: string): string {
  return `/login?next=${encodeURIComponent(pathname)}`;
}

/**
 * Decides whether `user` may view `pathname`.
 *
 * Order matters: a banned account is turned away before any role check, so a
 * banned admin cannot reach the admin dashboard.
 */
export function evaluateAccess(
  user: GuardUser | null,
  options: { pathname: string; requiredRole?: UserRole },
): AccessDecision {
  if (!user) {
    return {
      type: "redirect",
      to: loginRedirect(options.pathname),
      because: "no-session",
    };
  }

  if (user.isBanned) {
    return {
      type: "redirect",
      to: "/login?reason=banned",
      because: "banned",
    };
  }

  // Admins deliberately do not inherit the buyer or seller dashboards —
  // docs/05 §3 requires the three roles to stay strictly separated.
  if (options.requiredRole && user.role !== options.requiredRole) {
    return { type: "redirect", to: "/unauthorized", because: "wrong-role" };
  }

  return { type: "allow" };
}

/** `approved` never reaches the gate — that branch returns `allow`. */
export type GatedSellerStatus = Exclude<SellerStatus, "approved"> | "none";

export type SellerGate =
  | { type: "allow" }
  | { type: "gate"; status: GatedSellerStatus };

/**
 * An approved seller sees the dashboard; every other seller state sees the
 * status page **in place of** it, rather than being redirected away
 * (docs/05 §3, §25).
 */
export function evaluateSellerGate(user: GuardUser): SellerGate {
  const status = user.sellerStatus;
  if (status === "approved") return { type: "allow" };
  return { type: "gate", status: status ?? "none" };
}

/** Role-specific dashboard path, used by `/dashboard` with no segment. */
export function dashboardPathForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "seller":
      return "/dashboard/seller";
    default:
      return "/dashboard/user";
  }
}
