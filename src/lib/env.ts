/**
 * Client-safe environment configuration.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * SECURITY CONTRACT — read before adding anything here.
 *
 * This module is imported by Client Components, so everything it reads is
 * inlined into the JavaScript bundle and is readable by anyone who opens
 * devtools. Only `NEXT_PUBLIC_*` variables may ever appear in this file.
 *
 * Secrets — MONGODB_URI, BETTER_AUTH_SECRET, CLOUDINARY_API_SECRET,
 * GEMINI_API_KEY, SSLCOMMERZ_STORE_PASSWORD, STRIPE_SECRET_KEY — live in the
 * Express server's own environment and are never referenced from `client/`.
 * See docs/02-tech-stack.md §4 and docs/14-security.md §3.
 *
 * `process.env.X` must be written out literally for Next.js to inline it;
 * dynamic lookups like `process.env[name]` silently return undefined in the
 * browser, which is why this file reads each key by hand.
 * ────────────────────────────────────────────────────────────────────────────
 */

const DEFAULT_API_BASE_URL = "http://localhost:5000/api/v1";
const DEFAULT_SITE_URL = "http://localhost:3000";

function readPublic(value: string | undefined, fallback: string, key: string) {
  const resolved = (value ?? "").trim() || fallback;

  if (!value && process.env.NODE_ENV === "production") {
    // Loud in production, tolerated locally so `npm run dev` works unconfigured.
    console.warn(
      `[grabit] ${key} is not set — falling back to "${fallback}". ` +
        "Set it in the hosting dashboard before deploying.",
    );
  }

  return resolved.replace(/\/+$/, "");
}

export const env = {
  /** Base URL of the Express REST API, including the /api/v1 prefix. */
  apiBaseUrl: readPublic(
    process.env.NEXT_PUBLIC_API_BASE_URL,
    DEFAULT_API_BASE_URL,
    "NEXT_PUBLIC_API_BASE_URL",
  ),

  /** Public origin of this Next.js app — used for auth callbacks. */
  siteUrl: readPublic(
    process.env.NEXT_PUBLIC_SITE_URL,
    DEFAULT_SITE_URL,
    "NEXT_PUBLIC_SITE_URL",
  ),

  isProduction: process.env.NODE_ENV === "production",
  isDevelopment: process.env.NODE_ENV === "development",
} as const;

/** Request timeout in milliseconds. */
export const API_TIMEOUT_MS = 15_000;

/**
 * Where Better Auth mints short-lived JWTs. Served by the Next.js app itself
 * (the JWT plugin endpoint), so it is same-origin and the session cookie
 * rides along automatically. See `lib/api/token.ts`.
 */
export const AUTH_TOKEN_ENDPOINT = "/api/auth/token";
