"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { MenuUser } from "@/components/auth/user-menu";
import { orangeButton } from "@/components/home/styles";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

/**
 * The header's "Start selling" call to action, shared by both navbars. Only a
 * logged-in buyer sees it: sellers and admins have nothing to sign up for, and
 * visitors get Log in and Register instead.
 */
export function StartSellingButton({ className }: { className?: string }) {
  const user = useSession().data?.user as MenuUser | undefined;
  if (user?.role !== "user") return null;

  return (
    <Link href="/become-seller" className={cn(orangeButton, "shrink-0", className)}>
      Start selling
      <ArrowRight className="size-4" aria-hidden="true" />
    </Link>
  );
}
