/**
 * Pure policy functions used by the Better Auth server config (docs/09).
 *
 * They live outside `lib/auth.ts` with no imports of their own so they can be
 * unit-tested without standing up a database, and so the rules are readable
 * in one place rather than buried in middleware.
 */

/**
 * Password policy at the backend boundary — docs/09 §4.2.
 * At least 6 characters, with at least one uppercase and one lowercase letter.
 *
 * The register form enforces a stricter set for UX (it also asks for a digit
 * and a symbol). This is the floor the server will not go below; the client
 * is free to be stricter, never looser.
 */
export const PASSWORD_POLICY = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;

export const PASSWORD_POLICY_MESSAGE =
  "Password must be at least 6 characters and include at least one uppercase and one lowercase letter";

export function isPasswordAcceptable(password: unknown): password is string {
  return typeof password === "string" && PASSWORD_POLICY.test(password);
}

export interface SignUpUserDraft {
  businessName?: unknown;
  [key: string]: unknown;
}

export interface RoleAssignment {
  role: "user" | "seller";
  sellerStatus: "pending" | null;
}

/**
 * Decides the role for a newly created account — docs/09 §4.1 Path A, §4.3.
 *
 * `role` and `sellerStatus` are declared `input: false` on the Better Auth
 * user model, so a sign-up payload can never name a role. Seller intent is
 * inferred from the business fields the register form collects, and the
 * server decides what that intent means.
 *
 * The important property: the only two reachable outcomes are a plain buyer
 * and a *pending* seller. No request shape can produce `admin`, or a seller
 * that is already approved.
 */
export function resolveSignUpRole(user: SignUpUserDraft): RoleAssignment {
  const businessName =
    typeof user.businessName === "string" ? user.businessName.trim() : "";

  return businessName
    ? { role: "seller", sellerStatus: "pending" }
    : { role: "user", sellerStatus: null };
}
