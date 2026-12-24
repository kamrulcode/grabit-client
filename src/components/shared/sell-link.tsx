"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { MenuUser } from "@/components/auth/user-menu";
import { useSession } from "@/lib/auth-client";

/**
 * A "Start selling" button that everyone sees. It leads to the next step for
 * the account: sign up, apply to sell, or list an item.
 */
export function SellLink({ className }: { className?: string }) {
  const user = useSession().data?.user as MenuUser | undefined;

  // Admins fall through to /register, which sends them on to their dashboard.
  const href =
    user?.role === "user"
      ? "/become-seller"
      : user?.role === "seller"
        ? "/dashboard/seller/listings/create"
        : "/register";

  return (
    <Link href={href} className={className}>
      Start selling
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
