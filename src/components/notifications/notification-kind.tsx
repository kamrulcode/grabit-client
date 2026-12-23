import {
  Bell,
  CreditCard,
  Megaphone,
  Package,
  ShoppingBag,
  Star,
  Store,
  TrendingDown,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

/** How each family of server notification types is shown. */
const KINDS: [prefix: string, label: string, icon: LucideIcon, tone: string][] = [
  ["order_", "Order", ShoppingBag, "bg-info-tint text-info"],
  ["payment_", "Payment", CreditCard, "bg-success-tint text-success"],
  ["seller_application_", "Seller application", Store, "bg-warning-tint text-warning"],
  ["listing_", "Listing", Package, "bg-primary-tint text-primary"],
  ["new_review", "Review", Star, "bg-warning-tint text-warning"],
  ["review_", "Review", Star, "bg-warning-tint text-warning"],
  ["price_drop", "Price drop", TrendingDown, "bg-success-tint text-success"],
  ["promotion_", "Promotion", Megaphone, "bg-primary-tint text-primary"],
];

export function notificationKind(type: string | null) {
  const [, label, icon, tone] = KINDS.find(([prefix]) => type?.startsWith(prefix)) ?? [
    "",
    "Update",
    Bell,
    "bg-paper-200 text-ink-700",
  ];
  return { label, icon, tone };
}

export function NotificationIcon({ type, className }: { type: string | null; className?: string }) {
  const { icon: Icon, tone } = notificationKind(type);

  return (
    <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tone, className)}>
      <Icon className="size-4" aria-hidden="true" />
    </span>
  );
}
