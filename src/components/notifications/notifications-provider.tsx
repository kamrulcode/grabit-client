"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { isApiError, notificationsService } from "@/lib/api";

/** The API pushes nothing for notifications, and rate-limits, so poll gently. */
const POLL_MS = 60_000;

interface NotificationsState {
  unread: number;
  /** Both resolve to false when the API refuses. */
  markRead: (id: string) => Promise<boolean>;
  markAllRead: () => Promise<boolean>;
}

const NotificationsContext = createContext<NotificationsState | null>(null);

export function useNotifications(): NotificationsState {
  const state = useContext(NotificationsContext);
  if (!state) throw new Error("useNotifications needs NotificationsProvider");
  return state;
}

/**
 * One unread count for the bell, the sidebar and the notification center. It
 * is read on each page, on focus and on a timer, and a rise is announced so
 * order, payment and application updates don't wait for a reload.
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);
  /** The last count seen; null until the first read, which announces nothing. */
  const known = useRef<number | null>(null);
  /** Set on a 404, so a server without the routes isn't asked again. */
  const missing = useRef(false);

  const set = useCallback((count: number) => {
    known.current = count;
    setUnread(count);
  }, []);

  const markRead = useCallback(
    async (id: string) => {
      set(Math.max((known.current ?? 1) - 1, 0));
      try {
        await notificationsService.markRead(id);
        return true;
      } catch {
        toast.error("Couldn't mark that as read. Please try again.");
        set((await notificationsService.unreadCount().catch(() => null)) ?? 0);
        return false;
      }
    },
    [set],
  );

  const markAllRead = useCallback(async () => {
    try {
      await notificationsService.markAllRead();
      set(0);
      return true;
    } catch {
      toast.error("Couldn't mark those as read. Please try again.");
      return false;
    }
  }, [set]);

  const announce = useCallback(async () => {
    // The center lists them itself; reload it rather than covering it.
    if (window.location.pathname.endsWith("/notifications")) return router.refresh();

    const [latest] = await notificationsService.recent(1).catch(() => []);
    if (!latest) return;
    const { id, link } = latest;
    toast(latest.title, {
      id,
      description: latest.message,
      action: link
        ? {
            label: "View",
            onClick: () => {
              void markRead(id);
              router.push(link);
            },
          }
        : undefined,
    });
  }, [markRead, router]);

  const refresh = useCallback(() => {
    if (missing.current) return;
    notificationsService.unreadCount().then(
      (count) => {
        if (count === null) return;
        const rose = known.current !== null && count > known.current;
        set(count);
        if (rose) void announce();
      },
      (error: unknown) => {
        // Keep the last count; a badge is not worth an error message.
        missing.current = isApiError(error) && error.status === 404;
      },
    );
  }, [announce, set]);

  useEffect(() => {
    refresh();
  }, [pathname, refresh]);

  useEffect(() => {
    const whenVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const timer = window.setInterval(whenVisible, POLL_MS);
    window.addEventListener("focus", whenVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", whenVisible);
    };
  }, [refresh]);

  return (
    <NotificationsContext value={{ unread, markRead, markAllRead }}>
      {children}
    </NotificationsContext>
  );
}
