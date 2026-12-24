"use client";

import Link from "next/link";

import type { MenuUser } from "@/components/auth/user-menu";
import { StartSellingButton } from "@/components/layout/start-selling-button";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

/**
 * Below `sm` the header bar has no room for these, so they get a row of their
 * own under it: Start selling for buyers, Log in and Register for visitors.
 */
export function MobileHeaderActions({ className }: { className?: string }) {
  const { data: session, isPending } = useSession();
  const user = session?.user as MenuUser | undefined;

  // Sellers and admins have nothing here.
  if (user && user.role !== "user") return null;

  return (
    <div className={cn("flex gap-2 px-4 pb-3 sm:hidden", className)}>
      {/* Holds the row’s height until the session is known. */}
      {isPending ? <span className="h-10" /> : null}
      <StartSellingButton className="h-10 min-w-0 flex-1 gap-1 px-2" />
      {!user && !isPending ? (
        <>
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-10 flex-1 rounded-full px-3 text-ink",
            )}
          >
            Log in
          </Link>
          <Link
            href="/register"
            className={cn(buttonVariants({ size: "sm" }), "h-10 flex-1 rounded-full px-3")}
          >
            Register
          </Link>
        </>
      ) : null}
    </div>
  );
}
