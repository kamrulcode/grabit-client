"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCheck } from "lucide-react";

import { NotificationIcon, notificationKind } from "@/components/notifications/notification-kind";
import { useNotifications } from "@/components/notifications/notifications-provider";
import { Button } from "@/components/ui/button";
import type { Notification } from "@/lib/api";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

/** One page of the notification center, with the read actions. */
export function NotificationList({ items }: { items: Notification[] }) {
  const { unread, markRead, markAllRead } = useNotifications();
  /** Marked here since the page was read from the API. */
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());

  async function mark(ids: string[], request: () => Promise<boolean>) {
    setRead((current) => new Set([...current, ...ids]));
    if (!(await request())) {
      setRead((current) => new Set([...current].filter((id) => !ids.includes(id))));
    }
  }

  return (
    <>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-ink-500" role="status">
          {unread ? `${unread} unread` : "You're all caught up."}
        </p>
        {unread ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => void mark(items.map((item) => item.id), markAllRead)}
          >
            <CheckCheck className="size-4" aria-hidden="true" />
            Mark all as read
          </Button>
        ) : null}
      </div>

      <ul className="mt-4 divide-y divide-line overflow-hidden rounded-md border border-line bg-surface">
        {items.map((item) => {
          const isRead = item.isRead || read.has(item.id);
          const markOne = () => void mark([item.id], () => markRead(item.id));

          return (
            <li key={item.id} className={cn("flex gap-3 p-3 sm:p-4", isRead || "bg-primary-tint/40")}>
              <NotificationIcon type={item.type} />

              <div className="min-w-0 flex-1">
                <h2 className={cn("text-sm text-ink", isRead ? "font-medium" : "font-bold")}>
                  {item.link ? (
                    <Link
                      href={item.link}
                      onClick={() => {
                        if (!isRead) markOne();
                      }}
                      className="underline-offset-4 hover:underline"
                    >
                      {item.title}
                    </Link>
                  ) : (
                    item.title
                  )}
                  {isRead ? null : <span className="sr-only"> (unread)</span>}
                </h2>
                <p className="mt-0.5 break-words text-sm text-ink-700">{item.message}</p>
                <p className="mt-1 text-xs text-ink-500">
                  {notificationKind(item.type).label} ·{" "}
                  <time dateTime={item.createdAt} suppressHydrationWarning>
                    {formatRelativeTime(item.createdAt)}
                  </time>
                </p>
              </div>

              {isRead ? null : (
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  aria-label={`Mark "${item.title}" as read`}
                  title="Mark as read"
                  onClick={markOne}
                >
                  <CheckCheck className="size-4" aria-hidden="true" />
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
