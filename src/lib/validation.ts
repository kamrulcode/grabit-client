/**
 * Pure, dependency-free validation helpers for the auth forms.
 *
 * These mirror the rules in docs/09-authentication-authorization.md §4.2.
 * When the API lands these move to a shared Zod schema so the client and the
 * Express backend validate identically — the backend stays the real boundary.
 */

export interface PasswordRule {
  id: string;
  label: string;
  test: (value: string) => boolean;
}

export const passwordRules: PasswordRule[] = [
  {
    id: "length",
    label: "At least 6 characters",
    test: (v) => v.length >= 6,
  },
  {
    id: "uppercase",
    label: "One uppercase letter",
    test: (v) => /[A-Z]/.test(v),
  },
  {
    id: "lowercase",
    label: "One lowercase letter",
    test: (v) => /[a-z]/.test(v),
  },
  {
    id: "number",
    label: "One number",
    test: (v) => /\d/.test(v),
  },
  {
    id: "special",
    label: "One special character",
    test: (v) => /[^A-Za-z0-9]/.test(v),
  },
];

export function passwordRuleState(value: string) {
  return passwordRules.map((rule) => ({
    ...rule,
    passed: rule.test(value),
  }));
}

export function passwordStrength(value: string) {
  const passed = passwordRules.filter((rule) => rule.test(value)).length;
  return { passed, total: passwordRules.length };
}

/** Pragmatic email check — the authoritative one happens server-side. */
export function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function validateName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Enter your full name";
  if (trimmed.length < 2) return "Name must be at least 2 characters";
  if (trimmed.length > 60) return "Name must be 60 characters or fewer";
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return "Enter your email address";
  if (!isValidEmail(value)) return "Enter a valid email address, like you@example.com";
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return "Enter a password";
  const failed = passwordRules.filter((rule) => !rule.test(value));
  if (failed.length > 0) return "Your password does not meet all the requirements yet";
  return undefined;
}

/** Sign-in only checks that a password was typed — rules are enforced at sign-up. */
export function validateRequiredPassword(value: string): string | undefined {
  return value ? undefined : "Enter your password";
}

export function validateConfirmPassword(
  password: string,
  confirm: string,
): string | undefined {
  if (!confirm) return "Re-enter your password";
  if (password !== confirm) return "Passwords do not match";
  return undefined;
}

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 1000;

export function validateMessage(value: string): string | undefined {
  const length = value.trim().length;
  if (length === 0) return "Write your message";
  if (length < MESSAGE_MIN) return `Add a little more — at least ${MESSAGE_MIN} characters`;
  if (length > MESSAGE_MAX) return `Keep it to ${MESSAGE_MAX} characters or fewer`;
  return undefined;
}

/** docs/08 §9.1. */
export const REVIEW_MIN = 10;
export const REVIEW_MAX = 500;

export function validateReviewComment(value: string): string | undefined {
  const length = value.trim().length;
  if (length < REVIEW_MIN) return `Write at least ${REVIEW_MIN} characters`;
  if (length > REVIEW_MAX) return `Keep it to ${REVIEW_MAX} characters or fewer`;
  return undefined;
}
