"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  type LucideIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clearAccessToken } from "@/lib/api/token";
import { signOut } from "@/lib/auth-client";
import {
  accountMenuFor,
  type AccountMenuItemId,
  type SessionUserLike,
} from "@/lib/auth-routing";
import { cn } from "@/lib/utils";

const ICONS: Record<AccountMenuItemId, LucideIcon> = {
  dashboard: LayoutDashboard,
  listings: Package,
  orders: ClipboardList,
  profile: Settings,
};

const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
};

export interface MenuUser extends SessionUserLike {
  name?: string | null;
  email?: string | null;
  image?: string | null;
}

export function initialsFor(name?: string | null, email?: string | null) {
  const source = (name ?? "").trim() || (email ?? "").trim();
  if (!source) return "G";

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * The avatar dropdown shown to signed-in users (docs/04 §6.6):
 * Dashboard (role-specific) · My listings (sellers only) · My orders ·
 * Profile settings · Log out.
 *
 * The item list comes from `accountMenuFor()` so the navbar and the mobile
 * drawer render exactly the same entries for a given role.
 */
export function UserMenu({ user, className }: { user: MenuUser; className?: string }) {
  const router = useRouter();
  const items = accountMenuFor(user);
  const roleLabel = ROLE_LABEL[user.role ?? "user"] ?? "Buyer";
  const isPendingSeller =
    user.role === "seller" && user.sellerStatus !== "approved";

  async function handleSignOut() {
    await signOut();
    clearAccessToken();
    router.push("/");
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label="Account menu"
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-full border border-line bg-paper-200/70 transition-colors",
          "hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className,
        )}
      >
        <Avatar className="size-9">
          {user.image ? <AvatarImage src={user.image} alt="" /> : null}
          <AvatarFallback className="bg-primary-tint text-xs font-semibold text-primary">
            {initialsFor(user.name, user.email)}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="truncate text-sm font-semibold text-ink">
            {user.name?.trim() || "Your account"}
          </span>
          <span className="truncate text-xs font-normal text-ink-500">
            {user.email}
          </span>
          <span className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-sm bg-primary-tint px-1.5 py-0.5 text-overline uppercase text-primary">
            {roleLabel}
            {isPendingSeller ? " · pending" : null}
          </span>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        {items.map((item) => {
          const Icon = ICONS[item.id];
          return (
            <DropdownMenuItem
              key={item.id}
              render={<Link href={item.href} />}
              nativeButton={false}
            >
              <Icon className="size-4 text-ink-500" aria-hidden="true" />
              {item.label}
            </DropdownMenuItem>
          );
        })}

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          onClick={() => void handleSignOut()}
        >
          <LogOut className="size-4" aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
