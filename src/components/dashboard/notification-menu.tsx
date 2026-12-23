"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationIcon } from "@/components/notifications/notification-kind";
import { useNotifications } from "@/components/notifications/notifications-provider";
import { Skeleton } from "@/components/ui/skeleton";
import { isApiError, notificationsService, type Notification } from "@/lib/api";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

type State =
  | { status: "idle" | "loading" | "unavailable" | "error" }
  | { status: "ok"; items: Notification[] };

/**
 * Header bell: the five latest, read each time the menu opens. The unread
 * count is shared with the sidebar and the notification center.
 */
export function NotificationMenu({ href }: { href: string }) {
  const [state, setState] = useState<State>({ status: "idle" });
  const { unread, markRead: readOne, markAllRead } = useNotifications();

  async function load() {
    // Keep showing the last list while it is read again.
    setState((current) => (current.status === "ok" ? current : { status: "loading" }));
    try {
      setState({ status: "ok", items: await notificationsService.recent(5) });
    } catch (error) {
      setState({
        status:
          isApiError(error) && error.status === 404 ? "unavailable" : "error",
      });
    }
  }

  function handleOpenChange(open: boolean) {
    if (open) void load();
  }

  /** Marks one, or all, as read at once and re-reads if the API refuses. */
  async function markRead(id?: string) {
    setState((current) =>
      current.status === "ok"
        ? {
            status: "ok",
            items: current.items.map((item) =>
              !id || item.id === id ? { ...item, isRead: true } : item,
            ),
          }
        : current,
    );
    if (!(await (id ? readOne(id) : markAllRead()))) void load();
  }

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        className="relative grid size-11 shrink-0 place-items-center rounded-full border border-line bg-paper-200/70 text-ink-700 transition-colors hover:border-primary hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        <Bell className="size-5" aria-hidden="true" />
        {unread ? (
          <span
            aria-hidden="true"
            className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.65rem] font-semibold text-primary-foreground"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-80 max-w-[calc(100vw-2rem)]">
        <p className="px-2 py-1.5 text-sm font-semibold text-ink">
          Notifications
        </p>
        {state.status === "ok" && unread ? (
          <DropdownMenuItem closeOnClick={false} onClick={() => void markRead()}>
            <CheckCheck className="size-4" aria-hidden="true" />
            Mark all as read
          </DropdownMenuItem>
        ) : null}

        {state.status === "idle" || state.status === "loading" ? (
          <div className="space-y-2 p-2" role="status" aria-label="Loading">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : state.status !== "ok" ? (
          <p className="px-2 py-4 text-sm text-ink-500">
            {state.status === "unavailable"
              ? "Notifications aren't available yet."
              : "Couldn't load notifications. Close and reopen to try again."}
          </p>
        ) : state.items.length === 0 ? (
          <p className="px-2 py-4 text-sm text-ink-500">
            You have no notifications.
          </p>
        ) : (
          state.items.map((item) => (
            <DropdownMenuItem
              key={item.id}
              className="flex items-start gap-2"
              onClick={() => {
                if (!item.isRead) void markRead(item.id);
              }}
              {...(item.link
                ? { render: <Link href={item.link} />, nativeButton: false }
                : {})}
            >
              <NotificationIcon type={item.type} className="size-8" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span
                  className={cn("text-sm text-ink", item.isRead ? "font-medium" : "font-bold")}
                >
                  {item.title}
                  {item.isRead ? null : <span className="sr-only"> (unread)</span>}
                </span>
                <span className="text-xs text-ink-500">{item.message}</span>
                <span className="text-xs text-ink-500">
                  {formatRelativeTime(item.createdAt)}
                </span>
              </span>
            </DropdownMenuItem>
          ))
        )}
        <DropdownMenuItem
          className="justify-center font-semibold text-primary"
          render={<Link href={href} />}
          nativeButton={false}
        >
          View all notifications
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
