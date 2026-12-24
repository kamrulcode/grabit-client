"use client";

import Link from "next/link";
import { Heart, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { AuthNavActions } from "@/components/auth/auth-nav-actions";
import type { MenuUser } from "@/components/auth/user-menu";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { useSession } from "@/lib/auth-client";
import { dashboardPathFor } from "@/lib/auth-routing";
import { cn } from "@/lib/utils";

const iconButton =
  "grid size-9 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-paper-200 sm:size-10";

/** Theme, wishlist and account controls at the end of the header. */
export function HomeAccountIcons() {
  const { resolvedTheme, setTheme } = useTheme();
  const { access } = useWishlist();
  const user = useSession().data?.user as MenuUser | undefined;

  const wishlistPath = `${dashboardPathFor(user ?? {})}/wishlist`;

  return (
    <div className="flex items-center sm:gap-1">
      <button
        type="button"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        className={iconButton}
      >
        {/* CSS picks the icon and label, so server and client markup match. */}
        <Sun className="size-4.5 dark:hidden" aria-hidden="true" />
        <Moon className="hidden size-4.5 dark:block" aria-hidden="true" />
        <span className="sr-only dark:hidden">Switch to dark theme</span>
        <span className="sr-only hidden dark:inline">Switch to light theme</span>
      </button>

      {access === "forbidden" ? null : (
        <Link
          href={user ? wishlistPath : `/login?next=${encodeURIComponent(wishlistPath)}`}
          aria-label="Wishlist"
          // The narrowest phones have no room for it beside the avatar.
          className={cn(iconButton, user && "max-[23rem]:hidden")}
        >
          <Heart className="size-4.5" aria-hidden="true" />
        </Link>
      )}

      {/* The avatar when signed in, Log in and Register when not. */}
      <AuthNavActions />
    </div>
  );
}
