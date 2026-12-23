"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CheckCheck, TrendingDown } from "lucide-react";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { isApiError, notificationsService, type Notification } from "@/lib/api";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

type State =
  | { status: "idle" | "loading" | "unavailable" | "error" }
  | { status: "ok"; items: Notification[] };

/**
 * Header bell. The unread count arrives with the page and is read again on
 * each navigation and when the tab regains focus, so price drops show up
 * without a reload. The list is read each time the menu opens.
 */
export function NotificationMenu({ unread: initial }: { unread: number | null }) {
  const [state, setState] = useState<State>({ status: "idle" });
  const [unread, setUnread] = useState(initial);
  const pathname = usePathname();
  /** Set on a 404, so a server without the routes isn't asked again. */
  const missing = useRef(false);

  useEffect(() => {
    async function refresh() {
      if (missing.current) return;
      try {
        setUnread(await notificationsService.unreadCount());
      } catch (error) {
        // Keep the last count; a badge is not worth an error message.
        missing.current = isApiError(error) && error.status === 404;
      }
    }

    void refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, [pathname]);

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
    setUnread((count) => (id ? Math.max((count ?? 1) - 1, 0) : 0));

    try {
      await (id ? notificationsService.markRead(id) : notificationsService.markAllRead());
    } catch {
      toast.error("Couldn't mark that as read. Please try again.");
      setUnread(await notificationsService.unreadCount().catch(() => initial));
      void load();
    }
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
              className="flex flex-col items-start gap-0.5"
              onClick={() => {
                if (!item.isRead) void markRead(item.id);
              }}
              {...(item.link
                ? { render: <Link href={item.link} />, nativeButton: false }
                : {})}
            >
              <span
                className={cn(
                  "text-sm text-ink",
                  item.isRead ? "font-medium" : "font-bold",
                )}
              >
                {item.type === "price_drop" ? (
                  <TrendingDown className="mr-1.5 inline size-4 text-success" aria-hidden="true" />
                ) : null}
                {item.title}
                {item.isRead ? null : <span className="sr-only"> (unread)</span>}
              </span>
              <span className="text-xs text-ink-500">{item.message}</span>
              <span className="text-xs text-ink-500">
                {formatRelativeTime(item.createdAt)}
              </span>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
