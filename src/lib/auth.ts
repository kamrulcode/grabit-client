import { APIError, createAuthMiddleware } from "better-auth/api";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

import {
  PASSWORD_POLICY_MESSAGE,
  isPasswordAcceptable,
  resolveSignUpRole,
} from "@/lib/auth-hooks";

/**
 * Better Auth server configuration (docs/09).
 *
 * Better Auth lives in this Next.js app and is the only issuer of sessions and
 * JWTs; Express is a pure verifier against the JWKS published here. Both apps
 * point at the same MongoDB cluster/database.
 *
 * Privilege-escalation guard ([M]): `role`, `sellerStatus` and `isBanned` are
 * declared with `input: false`, so no client payload can set them at sign-up.
 * Verified behaviour differs slightly per field — fields that declare a
 * `defaultValue` (`role`, `isBanned`) are silently reset to that default,
 * while `sellerStatus`, which has none, makes Better Auth reject the whole
 * request with `FIELD_NOT_ALLOWED`. Either way a crafted body cannot produce
 * an admin or an already-approved seller. Role changes happen only through
 * application logic (the hook below, admin promotion, seller approval).
 */

const baseURL = (
  process.env.BETTER_AUTH_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "http://localhost:3000"
).replace(/\/$/, "");

// Fallbacks keep `next build` working before env vars are configured; in any
// real deployment MONGODB_URI / BETTER_AUTH_SECRET / BETTER_AUTH_URL must be
// set (see .env.local.example). The Mongo client connects lazily, so merely
// importing this module opens no connection.
const mongodbUri =
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/grabit";

const globalForAuth = globalThis as { __grabitMongoClient?: MongoClient };
const client =
  globalForAuth.__grabitMongoClient ?? new MongoClient(mongodbUri);
globalForAuth.__grabitMongoClient = client;

const db = client.db();

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [baseURL],
  database: mongodbAdapter(db, {
    client,
    // `users`, `sessions`, `accounts`, `verifications`, `jwks` (docs/07).
    usePlural: true,
    // Standalone/local mongod has no replica set and cannot run transactions;
    // Atlas (production) can flip this back to true.
    transaction: false,
  }),
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "user", input: false },
      sellerStatus: { type: "string", required: false, input: false },
      isBanned: { type: "boolean", defaultValue: false, input: false },
      phone: { type: "string", required: false },
      address: { type: "string", required: false },
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
      wishlist: {
        type: "string[]",
        required: false,
        defaultValue: [],
        input: false,
      },
    },
  },
  session: {
    // Sessions survive reloads: 7-day expiry, refreshed once a day old.
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  databaseHooks: {
    user: {
      create: {
        /**
         * Path A — "I want to Sell" at registration (docs/09 §4.1, §4.3).
         *
         * `role` and `sellerStatus` stay `input: false`, so the browser can
         * never name a role. Instead the server *infers* seller intent from
         * the presence of the business fields, and decides for itself what
         * that means. The only reachable outcome is seller/pending — an
         * `admin` account can never be created from the wire.
         */
        before: async (user) => {
          const { role, sellerStatus } = resolveSignUpRole(user);
          if (role === "user") {
            // Force the buyer role explicitly rather than trusting the draft:
            // `input: false` already replaces a client-sent role with the
            // "user" default on create, and this keeps it that way even if a
            // future creation path (e.g. a provider profile) reaches this
            // hook without that parsing.
            return { data: { ...user, role: "user" as const } };
          }

          return { data: { ...user, role, sellerStatus } };
        },
      },
    },
  },
  hooks: {
    // Password policy at the backend boundary (docs/09 §4.2): at least 6
    // characters with at least one uppercase and one lowercase letter. The
    // register form validates the same rules for UX; this hook is enforcement.
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const body = ctx.body as { password?: unknown } | undefined;
      if (!isPasswordAcceptable(body?.password)) {
        throw new APIError("BAD_REQUEST", { message: PASSWORD_POLICY_MESSAGE });
      }
    }),
  },
  plugins: [
    jwt({
      jwt: {
        issuer: baseURL,
        audience: "grabit-api",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          role: user.role,
          sellerStatus: user.sellerStatus ?? null,
        }),
      },
    }),
  ],
});
