"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, MessageSquare, Search } from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { useMessaging } from "@/components/messaging/messaging-provider";
import { UnreadBadge } from "@/components/messaging/unread-badge";
import { useNotifications } from "@/components/notifications/notifications-provider";
import { activeDashboardItem, dashboardNavFor } from "@/lib/dashboard/nav";
import { cn } from "@/lib/utils";

const ITEM = "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium";

/** Sidebar body, shared by the desktop rail and the mobile drawer. */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const items = dashboardNavFor(pathname);
  const current = activeDashboardItem(items, pathname);
  const messages = useMessaging()?.unread ?? 0;
  const notifications = useNotifications().unread;

  return (
    <div className="flex flex-1 flex-col gap-6 px-3 py-4">
      <nav aria-label="Dashboard">
        <ul className="flex flex-col gap-1">
          {items.map(({ label, icon: Icon, href }) => {
            const active = Boolean(href) && href === current?.href;
            const unread = Icon === MessageSquare ? messages : Icon === Bell ? notifications : 0;

            return (
              <li key={label}>
                {href ? (
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={href === pathname ? "page" : undefined}
                    className={cn(
                      ITEM,
                      "transition-colors",
                      active
                        ? "bg-primary-tint text-primary"
                        : "text-ink-700 hover:bg-secondary hover:text-ink",
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                    {unread ? (
                      <>
                        <UnreadBadge count={unread} className="ml-auto" />
                        <span className="sr-only">, {unread} unread</span>
                      </>
                    ) : null}
                  </Link>
                ) : (
                  <span className={cn(ITEM, "text-ink-500")}>
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                    <span className="ml-auto rounded-sm border border-line px-1.5 py-0.5 text-overline uppercase">
                      Soon
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-2 border-t border-line pt-4">
        <Link
          href="/listings"
          onClick={onNavigate}
          className={cn(ITEM, "text-ink-700 hover:bg-secondary hover:text-ink")}
        >
          <Search className="size-4" aria-hidden="true" />
          Browse listings
        </Link>
        <SignOutButton />
      </div>
    </div>
  );
}
