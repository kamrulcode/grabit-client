"use client";

import { useState } from "react";
import { toast } from "sonner";

import { PersonAvatar } from "@/components/messaging/person-avatar";
import { UnreadBadge } from "@/components/messaging/unread-badge";
import { Button } from "@/components/ui/button";
import type { Conversation } from "@/lib/api";
import { toUserMessage } from "@/lib/api/errors";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function ConversationList({
  items,
  selected,
  userId,
  hasMore,
  onSelect,
  onLoadMore,
}: {
  items: Conversation[];
  selected: string | null;
  userId: string;
  hasMore: boolean;
  onSelect: (id: string) => void;
  onLoadMore: () => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);

  async function loadMore() {
    setLoading(true);
    try {
      await onLoadMore();
    } catch (error) {
      toast.error(toUserMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <nav aria-label="Conversations" className="relative h-full overflow-y-auto">
      <ul>
        {items.map((item) => {
          const current = item.id === selected;
          // The open conversation is being read right now.
          const unread = current ? 0 : item.unread;

          return (
            <li key={item.id} className="border-b border-line">
              <button
                type="button"
                aria-current={current ? "true" : undefined}
                onClick={() => onSelect(item.id)}
                className={cn(
                  "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors",
                  current ? "bg-primary-tint" : "hover:bg-secondary",
                )}
              >
                <PersonAvatar name={item.other.name} image={item.other.image} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-ink">
                      {item.other.name}
                    </span>
                    <time dateTime={item.lastAt} className="shrink-0 text-xs text-ink-500">
                      {formatRelativeTime(item.lastAt)}
                    </time>
                  </span>
                  {item.aboutListing ? (
                    <span className="block truncate text-xs font-medium text-primary">
                      {item.listing?.title ?? "Listing no longer available"}
                    </span>
                  ) : null}
                  <span className="mt-0.5 flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-sm",
                        unread ? "font-semibold text-ink" : "text-ink-500",
                      )}
                    >
                      {item.preview
                        ? `${item.preview.senderId === userId ? "You: " : ""}${item.preview.text}`
                        : "No messages yet"}
                    </span>
                    <UnreadBadge count={unread} />
                    {unread ? <span className="sr-only">{unread} unread</span> : null}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {hasMore ? (
        <div className="p-3 text-center">
          <Button variant="ghost" size="sm" disabled={loading} onClick={loadMore}>
            {loading ? "Loading…" : "Older conversations"}
          </Button>
        </div>
      ) : null}
    </nav>
  );
}
