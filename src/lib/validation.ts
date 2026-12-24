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

/** docs/08 §4.1. */
export const BUSINESS_NAME_MAX = 80;
export const BUSINESS_DESCRIPTION_MAX = 500;

export function validateBusinessName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Enter your business name";
  if (trimmed.length < 2) return "Business name must be at least 2 characters";
  if (trimmed.length > BUSINESS_NAME_MAX) return `Business name must be ${BUSINESS_NAME_MAX} characters or fewer`;
  return undefined;
}

export function validateBusinessDescription(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return "Describe your business";
  if (trimmed.length < 20) return "Description must be at least 20 characters";
  if (trimmed.length > BUSINESS_DESCRIPTION_MAX) return `Description must be ${BUSINESS_DESCRIPTION_MAX} characters or fewer`;
  return undefined;
}

/** docs/08 §3.2. Phone and address are optional. */
export const ADDRESS_MAX = 200;
export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;

/** The number as the API stores it: without spaces or dashes. */
export function normalizePhone(value: string): string {
  return value.replace(/[\s-]/g, "");
}

export function validatePhone(value: string): string | undefined {
  const phone = normalizePhone(value);
  if (!phone || /^(\+880|0)1[3-9]\d{8}$/.test(phone)) return undefined;
  return "Enter a valid Bangladeshi number, like 01712345678";
}

/** docs/08 §14. The server also checks the file's real content. */
export const DOCUMENT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
/** Kept under the ~4.5 MB request body cap of the API's serverless host. */
export const DOCUMENT_MAX_BYTES = 4 * 1024 * 1024;

export function validateDocumentFile(
  file: { type: string; size: number } | null,
): string | undefined {
  if (!file) return "Add your NID or business document";
  if (!DOCUMENT_TYPES.includes(file.type)) return "Use a JPG, PNG, WebP or PDF file";
  if (file.size === 0) return "That file is empty";
  if (file.size > DOCUMENT_MAX_BYTES) return "The file must be 4 MB or smaller";
  return undefined;
}

/** docs/08 §6 and docs/05 §28. */
export const LISTING_TITLE_MAX = 120;
export const LISTING_DESCRIPTION_MAX = 2000;
export const LISTING_PRICE_MAX = 10_000_000;
export const LISTING_IMAGE_MAX = 8;
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const IMAGE_MAX_BYTES = 5 * 1024 * 1024;

export interface ListingFormValues {
  title: string;
  description: string;
  categoryId: string;
  condition: string;
  price: string;
  location: string;
}

export type ListingFormErrors = Partial<
  Record<keyof ListingFormValues | "images", string>
>;

export function validateListing(
  values: ListingFormValues,
  imageCount: number,
): ListingFormErrors {
  const errors: ListingFormErrors = {};
  const title = values.title.trim();
  const description = values.description.trim();
  const location = values.location.trim();
  const price = values.price.trim();

  if (title.length < 5) errors.title = "Title must be at least 5 characters";
  else if (title.length > LISTING_TITLE_MAX) errors.title = `Title must be ${LISTING_TITLE_MAX} characters or fewer`;

  if (description.length < 20) errors.description = "Description must be at least 20 characters";
  else if (description.length > LISTING_DESCRIPTION_MAX) errors.description = `Description must be ${LISTING_DESCRIPTION_MAX} characters or fewer`;

  if (!values.categoryId) errors.categoryId = "Choose a category";
  if (!values.condition) errors.condition = "Choose the condition";

  if (!/^\d+$/.test(price) || Number(price) <= 0) errors.price = "Enter a whole number of taka above 0";
  else if (Number(price) > LISTING_PRICE_MAX) errors.price = "Price must be ৳ 10,000,000 or less";

  if (location.length < 2) errors.location = "Enter where the item is";
  else if (location.length > 100) errors.location = "Location must be 100 characters or fewer";

  if (imageCount < 1) errors.images = "Add at least one photo";
  else if (imageCount > LISTING_IMAGE_MAX) errors.images = `Use at most ${LISTING_IMAGE_MAX} photos`;

  return errors;
}

export function validateListingImage(file: {
  type: string;
  size: number;
}): string | undefined {
  if (!IMAGE_TYPES.includes(file.type)) return "Use a JPG, PNG or WebP image";
  if (file.size === 0) return "That file is empty";
  if (file.size > IMAGE_MAX_BYTES) return "Each image must be 5 MB or smaller";
  return undefined;
}

export type ShippingErrors = Partial<
  Record<"fullName" | "phone" | "addressLine" | "city" | "postcode" | "note", string>
>;

/** Mirrors the order API's rules (docs/08 §7.1); the server decides. */
export function validateShippingAddress(address: {
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  postcode: string;
}): ShippingErrors {
  const errors: ShippingErrors = {};
  if (address.fullName.trim().length < 2) errors.fullName = "Enter the recipient's name.";
  if (!/^(\+880|880|0)?1[3-9]\d{8}$/.test(address.phone.replace(/[\s.-]/g, ""))) {
    errors.phone = "Enter a valid Bangladeshi mobile number.";
  }
  if (address.addressLine.trim().length < 5) errors.addressLine = "Enter the delivery address.";
  if (address.city.trim().length < 2) errors.city = "Enter the city.";
  if (address.postcode.trim().length < 4) errors.postcode = "Enter a postcode of at least 4 characters.";
  return errors;
}
