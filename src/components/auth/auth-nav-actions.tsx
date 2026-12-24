"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  ClipboardList,
  LayoutDashboard,
  Package,
  Settings,
  type LucideIcon,
} from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { UserMenu, type MenuUser } from "@/components/auth/user-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { clearAccessToken, setSessionExpiredHandler } from "@/lib/api/token";
import { initialsFor } from "@/lib/initials";
import { signOut, useSession } from "@/lib/auth-client";
import { accountMenuFor, type AccountMenuItemId } from "@/lib/auth-routing";
import { cn } from "@/lib/utils";

const ICONS: Record<AccountMenuItemId, LucideIcon> = {
  dashboard: LayoutDashboard,
  listings: Package,
  orders: ClipboardList,
  notifications: Bell,
  profile: Settings,
};

/**
 * Session-aware header actions (docs/04 §6.6).
 *
 * Signed out: Log in + Register.
 * Signed in: the avatar dropdown on desktop, and the same role-resolved
 * entries expanded in place inside the mobile drawer — a nested dropdown
 * inside a drawer is awkward on touch, so the items are listed flat there.
 *
 * Session state comes from Better Auth's httpOnly cookie, so it survives
 * reloads (docs/09 §5.2).
 */
export function AuthNavActions({
  variant = "desktop",
}: {
  variant?: "desktop" | "mobile";
}) {
  const { data: session, isPending } = useSession();

  // When the API client decides the session is gone for good, sign out
  // server-side too instead of leaving a zombie cookie behind.
  useEffect(() => {
    setSessionExpiredHandler(() => {
      void signOut().finally(() => clearAccessToken());
    });
  }, []);

  const user = session?.user as MenuUser | undefined;

  if (variant === "mobile") {
    // Reserve the footer's height so the drawer does not jump once the
    // session resolves.
    if (isPending) {
      return <span className="block h-24" aria-hidden="true" />;
    }

    if (user) {
      const items = accountMenuFor(user);

      return (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <Avatar className="size-10">
              {user.image ? <AvatarImage src={user.image} alt="" /> : null}
              <AvatarFallback className="bg-primary-tint text-xs font-semibold text-primary">
                {initialsFor(user.name, user.email)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">
                {user.name?.trim() || "Your account"}
              </p>
              <p className="truncate text-xs text-ink-500">{user.email}</p>
            </div>
          </div>

          <ul className="flex flex-col gap-1">
            {items.map((item) => {
              const Icon = ICONS[item.id];
              return (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-secondary"
                  >
                    <Icon className="size-4 text-ink-500" aria-hidden="true" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <SignOutButton className="w-full" />
        </div>
      );
    }

    return (
      <>
        <Link href="/login" className={buttonVariants({ variant: "outline" })}>
          Log in
        </Link>
        <Link href="/register" className={buttonVariants()}>
          Register
        </Link>
      </>
    );
  }

  // Desktop. Most visitors are signed out, so reserve the width of the two
  // links and the header does not shift for them once the session resolves.
  if (isPending) {
    return <span className="size-11 shrink-0 sm:w-40" aria-hidden="true" />;
  }

  if (user) {
    return <UserMenu user={user} />;
  }

  return (
    <>
      <Link
        href="/login"
        className={cn(
          buttonVariants({ variant: "ghost", size: "sm" }),
          "hidden rounded-full px-3 text-ink sm:inline-flex",
        )}
      >
        Log in
      </Link>
      <Link
        href="/register"
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "hidden rounded-full text-ink sm:inline-flex",
        )}
      >
        Register
      </Link>
    </>
  );
}
