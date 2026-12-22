import { AUTH_TOKEN_ENDPOINT } from "@/lib/env";

/**
 * Access-token handling for the API client.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * NOT WIRED UP YET. Better Auth is not installed, so `AUTH_TOKEN_ENDPOINT`
 * does not exist and `getAccessToken()` resolves to `null` — every request
 * simply goes out unauthenticated. This module exists so that the moment
 * Better Auth lands (docs/15 Phase 1) authentication becomes a one-file
 * change rather than a change at every call site.
 * ────────────────────────────────────────────────────────────────────────────
 *
 * Design, per docs/09 §7.2:
 *  - The token lives in a module-scoped variable, never in localStorage or
 *    sessionStorage, both of which any injected script can read.
 *  - It is minted on demand from the long-lived httpOnly session cookie.
 *  - Concurrent callers share one in-flight fetch rather than stampeding.
 *  - It is cached until shortly before expiry, then re-minted.
 */

interface CachedToken {
  value: string;
  /** Epoch ms after which the token must be re-minted. */
  expiresAt: number;
}

/** Re-mint this long before the real expiry, to survive clock skew. */
const EXPIRY_MARGIN_MS = 30_000;
/** Used when the endpoint does not tell us when the token expires. */
const ASSUMED_LIFETIME_MS = 5 * 60_000;

let cached: CachedToken | null = null;
let inFlight: Promise<string | null> | null = null;

/**
 * Swappable so tests — and Server Components, which have no browser session —
 * can supply a token another way.
 */
export type TokenProvider = () => Promise<string | null>;

let provider: TokenProvider = defaultProvider;

export function setTokenProvider(next: TokenProvider) {
  provider = next;
  clearAccessToken();
}

async function defaultProvider(): Promise<string | null> {
  // No session endpoint exists outside the browser, and Server Components
  // should pass a token explicitly instead.
  if (typeof window === "undefined") return null;

  try {
    const response = await fetch(AUTH_TOKEN_ENDPOINT, {
      credentials: "include",
      headers: { Accept: "application/json" },
    });

    // 401/404 both mean "no session" as far as the caller is concerned.
    if (!response.ok) return null;

    const payload: unknown = await response.json();
    if (payload && typeof payload === "object" && "token" in payload) {
      const token = (payload as { token?: unknown }).token;
      return typeof token === "string" && token.length > 0 ? token : null;
    }

    return null;
  } catch {
    // A missing endpoint or an offline browser is not an error worth throwing:
    // the request just proceeds unauthenticated and the API answers 401.
    return null;
  }
}

/** Returns a valid token, minting one if needed. `null` means signed out. */
export async function getAccessToken(): Promise<string | null> {
  if (cached && Date.now() < cached.expiresAt - EXPIRY_MARGIN_MS) {
    return cached.value;
  }

  // Share one request between concurrent callers.
  inFlight ??= provider()
    .then((token) => {
      cached = token
        ? { value: token, expiresAt: Date.now() + ASSUMED_LIFETIME_MS }
        : null;
      return token;
    })
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}

/** Drop the cached token so the next request mints a fresh one. */
export function clearAccessToken() {
  cached = null;
  inFlight = null;
}

/**
 * Called when a retried request still returns 401 — the session is genuinely
 * gone. Replaced with Better Auth's `signOut()` in Phase 1; for now it only
 * clears local state so nothing pretends to be signed in.
 */
export type SessionExpiredHandler = () => void;

let onSessionExpired: SessionExpiredHandler = () => {};

export function setSessionExpiredHandler(handler: SessionExpiredHandler) {
  onSessionExpired = handler;
}

export function notifySessionExpired() {
  clearAccessToken();
  onSessionExpired();
}
