"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { MessageSquare } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { ChatWindow } from "@/components/messaging/chat-window";
import { ConversationList } from "@/components/messaging/conversation-list";
import { useMessaging } from "@/components/messaging/messaging-provider";
import { useConversations } from "@/components/messaging/use-conversations";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Conversation list beside the chat; one at a time below `lg`. The open
 * conversation is `?c=<id>`, so it can be linked to and Back returns to the list.
 */
export function Inbox() {
  const messaging = useMessaging()!;
  const list = useConversations();
  const pathname = usePathname();
  const param = useSearchParams().get("c");
  // The id goes into request paths, so only an ObjectId is accepted.
  const selected = param && /^[a-f\d]{24}$/i.test(param) ? param : null;

  if (!selected) {
    if (list.status === "error") {
      return <ErrorState description="We couldn't load your messages." onRetry={list.retry} />;
    }
    if (list.status === "unavailable") {
      return (
        <EmptyState
          icon={MessageSquare}
          title="Not available yet"
          description="The Grabit server doesn't provide messaging here yet."
        />
      );
    }
    if (list.status === "ok" && list.items.length === 0) {
      return (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Use “Message seller” on a listing to ask about it. Replies appear here."
          action={{ label: "Browse listings", href: "/listings" }}
        />
      );
    }
  }

  return (
    <div className="grid h-[calc(100dvh-7.5rem)] min-h-96 overflow-hidden rounded-md border border-line bg-surface lg:h-[calc(100dvh-8.5rem)] lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
      <div className={cn("min-h-0 lg:border-r lg:border-line", selected && "hidden lg:block")}>
        {list.status === "loading" ? (
          <div role="status" aria-label="Loading conversations" className="space-y-3 p-4">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        ) : list.status !== "ok" ? (
          <ErrorState description="We couldn't load your conversations." onRetry={list.retry} />
        ) : (
          <ConversationList
            items={list.items}
            selected={selected}
            userId={messaging.userId}
            hasMore={list.hasMore}
            onSelect={(id) => window.history.pushState(null, "", `?c=${id}`)}
            onLoadMore={list.loadMore}
          />
        )}
      </div>

      <div className={cn("min-h-0", !selected && "hidden lg:block")}>
        {selected ? (
          <ChatWindow
            key={selected}
            id={selected}
            onBack={() => window.history.pushState(null, "", pathname)}
            onChange={list.refresh}
          />
        ) : (
          <p className="flex h-full items-center justify-center p-6 text-sm text-ink-500">
            Choose a conversation to read it.
          </p>
        )}
      </div>
    </div>
  );
}
