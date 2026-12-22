"use client";

import { createAuthClient } from "better-auth/react";
import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins";

import type { auth } from "@/lib/auth";

/**
 * Browser auth client (docs/09 §7.2).
 *
 * Sessions ride the httpOnly cookie Better Auth sets server-side — they are
 * never held in localStorage. Short-lived JWTs for the Express API are minted
 * on demand from that session (see lib/api/token.ts).
 *
 * `inferAdditionalFields` types the user object with role/sellerStatus/etc.
 * It is a type-only import of the server config, erased at compile time.
 */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<typeof auth>(), jwtClient()],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
