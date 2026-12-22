import { toNextJsHandler } from "better-auth/next-js";

import { auth } from "@/lib/auth";

/**
 * The only Next.js route handler in the app (docs/02 AD-02): Better Auth owns
 * /api/auth/* — sign-up, sign-in, sign-out, session and the JWT/JWKS endpoints
 * the Express API verifies against. No business logic lives here or in any
 * other Next.js route handler.
 */
export const { GET, POST } = toNextJsHandler(auth.handler);
