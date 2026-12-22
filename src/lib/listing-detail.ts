import type { ListingStatus } from "@/types";

/**
 * Pure rules for the listing detail page (docs/05 §6), kept free of React and
 * Next.js so they can be tested on their own.
 */

/**
 * The id comes straight from the URL and is interpolated into an API path, so
 * anything that could change that path is treated as "no such listing".
 */
export function isPlausibleListingId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id);
}

/**
 * Statuses a visitor may see. The API already 404s the rest for the public;
 * this is the second line of defence.
 */
export function isPubliclyVisible(status: ListingStatus): boolean {
  return status === "approved" || status === "sold";
}

export interface Viewer {
  id: string;
  role: "admin" | "user" | "seller";
  isBanned: boolean;
}

export type PurchaseState =
  | { kind: "buy"; href: string }
  | { kind: "sign-in"; href: string }
  | { kind: "own"; href: string }
  | { kind: "sold" }
  | { kind: "blocked"; reason: string };

/**
 * What the "Grab it" button should be for this viewer.
 *
 * This only decides what to show. The order API must enforce the same rules
 * (docs/08) — nothing here grants the ability to buy.
 */
export function purchaseState(
  listing: { id: string; status: ListingStatus; seller: { id: string } },
  viewer: Viewer | null,
): PurchaseState {
  const checkout = `/checkout/${listing.id}`;

  if (viewer && viewer.id === listing.seller.id) {
    return {
      kind: "own",
      href: `/dashboard/seller/listings/${listing.id}/edit`,
    };
  }

  if (listing.status === "sold") return { kind: "sold" };

  if (!viewer) {
    return { kind: "sign-in", href: `/login?next=${encodeURIComponent(checkout)}` };
  }

  if (viewer.isBanned) {
    return { kind: "blocked", reason: "Your account is suspended." };
  }

  // Admins moderate the marketplace; they do not trade on it (docs/05 §3).
  if (viewer.role === "admin") {
    return { kind: "blocked", reason: "Admin accounts cannot place orders." };
  }

  return { kind: "buy", href: checkout };
}
