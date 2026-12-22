import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import {
  evaluateAccess,
  evaluateSellerGate,
  type GuardUser,
  type SellerStatus,
  type UserRole,
} from "@/lib/auth-guard-rules";

export type { SellerStatus, UserRole };

/**
 * Server-side route guards (docs/05 §3, docs/09 §5.2).
 *
 * Every guard resolves in a Server Component *before any HTML streams*. That
 * ordering is the whole point: a client-side guard has to render once to find
 * out whether a session exists, and the usual bug is treating that first
 * "still loading" render as "signed out" — which bounces an authenticated
 * user to /login on every refresh. Reading the session on the server means
 * there is no loading state to misread.
 *
 * The decisions themselves live in `auth-guard-rules.ts` as pure functions;
 * this module only fetches the session and turns a decision into a redirect.
 */

export interface SessionUser extends GuardUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
}

function normalise(user: Record<string, unknown>): SessionUser {
  const role = user.role;
  const sellerStatus = user.sellerStatus;

  return {
    id: String(user.id ?? ""),
    name: typeof user.name === "string" ? user.name : "",
    email: typeof user.email === "string" ? user.email : "",
    image: typeof user.image === "string" ? user.image : null,
    // Anything unrecognised degrades to the least-privileged role rather than
    // being trusted as-is.
    role: role === "admin" || role === "seller" || role === "user" ? role : "user",
    sellerStatus:
      sellerStatus === "pending" ||
      sellerStatus === "approved" ||
      sellerStatus === "rejected" ||
      sellerStatus === "suspended"
        ? sellerStatus
        : null,
    isBanned: user.isBanned === true,
  };
}

/** The current session user, or `null` when signed out. Never redirects. */
export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;
  return normalise(session.user as unknown as Record<string, unknown>);
}

/**
 * The URL actually being requested, injected by `middleware.ts`.
 *
 * A layout has no other way to know its own path, and without this every
 * signed-out visitor would be returned to `/dashboard` after signing in
 * rather than to the deep link they followed. Falls back to the caller's
 * guess if the header is missing.
 */
async function currentPathname(fallback: string): Promise<string> {
  const requestHeaders = await headers();
  const pathname = requestHeaders.get("x-pathname");
  return pathname && pathname.startsWith("/") ? pathname : fallback;
}

/** Requires any authenticated, non-banned account. */
export async function requireSession(fallbackPath: string): Promise<SessionUser> {
  const user = await getSessionUser();
  const pathname = await currentPathname(fallbackPath);
  const decision = evaluateAccess(user, { pathname });

  if (decision.type === "redirect") {
    redirect(decision.to);
  }

  // `evaluateAccess` only allows a non-null user through.
  return user as SessionUser;
}

/**
 * Requires a specific role. A mismatch is a 403, not a 404 — the visitor is
 * authenticated, they simply are not permitted here.
 */
export async function requireRole(
  role: UserRole,
  fallbackPath: string,
): Promise<SessionUser> {
  const user = await getSessionUser();
  const pathname = await currentPathname(fallbackPath);
  const decision = evaluateAccess(user, { pathname, requiredRole: role });

  if (decision.type === "redirect") {
    redirect(decision.to);
  }

  return user as SessionUser;
}

/** True when a seller account is cleared to sell (docs/09 §4.3). */
export function isApprovedSeller(user: SessionUser): boolean {
  return evaluateSellerGate(user).type === "allow";
}

export { evaluateSellerGate };
