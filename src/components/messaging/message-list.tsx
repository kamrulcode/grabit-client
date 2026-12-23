"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { Message } from "@/lib/api";
import { toUserMessage } from "@/lib/api/errors";
import { dayLabel, formatTime } from "@/lib/messaging";
import { cn } from "@/lib/utils";

/**
 * Bubbles with day headings. Stays at the newest message unless the reader
 * has scrolled up, and holds their place when older ones are added.
 */
export function MessageList({
  messages,
  userId,
  hasEarlier,
  onLoadEarlier,
}: {
  messages: Message[];
  userId: string;
  hasEarlier: boolean;
  onLoadEarlier: () => Promise<void>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const fromBottom = useRef<number | null>(null);
  const [loading, setLoading] = useState(false);

  const newest = messages.at(-1);
  const newestIsMine = newest?.senderId === userId;

  useLayoutEffect(() => {
    const element = box.current;
    if (!element) return;
    if (fromBottom.current !== null) {
      element.scrollTop = element.scrollHeight - fromBottom.current;
      fromBottom.current = null;
    } else if (pinned.current || newestIsMine) {
      element.scrollTop = element.scrollHeight;
    }
  }, [messages.length, newestIsMine]);

  // A keyboard opening or a growing draft shrinks the box.
  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (pinned.current) element.scrollTop = element.scrollHeight;
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  async function loadEarlier() {
    const element = box.current;
    setLoading(true);
    if (element) fromBottom.current = element.scrollHeight - element.scrollTop;
    try {
      await onLoadEarlier();
    } catch (error) {
      fromBottom.current = null;
      toast.error(toUserMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      ref={box}
      tabIndex={0}
      role="log"
      aria-label="Messages"
      onScroll={({ currentTarget: el }) => {
        pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
      }}
      className="relative min-h-0 flex-1 overflow-y-auto px-4 py-3"
    >
      {hasEarlier ? (
        <div className="text-center">
          <Button variant="ghost" size="sm" disabled={loading} onClick={loadEarlier}>
            {loading ? "Loading…" : "Earlier messages"}
          </Button>
        </div>
      ) : null}

      {messages.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-500">
          No messages yet. Say hello, or ask about the item.
        </p>
      ) : null}

      <ol className="flex flex-col gap-2">
        {messages.map((message, i) => {
          const mine = message.senderId === userId;
          const day = dayLabel(message.createdAt);
          const newDay = i === 0 || day !== dayLabel(messages[i - 1].createdAt);

          return (
            <li key={message.id} className="flex flex-col">
              {newDay ? (
                <p className="my-2 text-center text-xs font-medium text-ink-500">{day}</p>
              ) : null}
              <div
                className={cn(
                  "max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap break-words sm:max-w-[70%]",
                  mine
                    ? "self-end bg-primary text-primary-foreground"
                    : "self-start bg-secondary text-ink",
                )}
              >
                <span className="sr-only">{mine ? "You: " : "Them: "}</span>
                {message.content}
              </div>
              <p className={cn("mt-0.5 text-xs text-ink-500", mine ? "self-end" : "self-start")}>
                <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                {mine && message === newest && message.readAt ? " · Seen" : null}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
