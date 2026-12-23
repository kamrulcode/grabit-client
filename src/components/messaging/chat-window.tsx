"use client";

import { ArrowLeft, WifiOff } from "lucide-react";

import { ErrorState } from "@/components/feedback/error-state";
import { ListingContext } from "@/components/messaging/listing-context";
import { MessageComposer } from "@/components/messaging/message-composer";
import { MessageList } from "@/components/messaging/message-list";
import { useMessaging } from "@/components/messaging/messaging-provider";
import { PersonAvatar } from "@/components/messaging/person-avatar";
import { useThread } from "@/components/messaging/use-thread";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function ChatWindow({
  id,
  onBack,
  onChange,
}: {
  id: string;
  onBack: () => void;
  onChange: () => void;
}) {
  const live = useMessaging()?.live;
  const thread = useThread(id, onChange);
  const { conversation } = thread;

  const back = (
    <Button variant="ghost" size="icon" aria-label="Back to conversations" onClick={onBack} className="lg:hidden">
      <ArrowLeft className="size-5" aria-hidden="true" />
    </Button>
  );

  if (thread.status === "loading") {
    return (
      <div role="status" aria-label="Loading conversation" className="space-y-3 p-4">
        <Skeleton className="h-12" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="ml-auto h-10 w-1/2" />
        <Skeleton className="h-10 w-3/5" />
      </div>
    );
  }

  if (thread.status !== "ok" || !conversation) {
    return (
      <div className="p-4">
        {back}
        {thread.status === "denied" ? (
          <p role="alert" className="py-10 text-center text-sm text-ink-700">
            This conversation isn&apos;t available.
          </p>
        ) : (
          <ErrorState description="We couldn't load this conversation." onRetry={thread.retry} />
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <header className="flex items-center gap-3 border-b border-line px-4 py-2">
        {back}
        <PersonAvatar name={conversation.other.name} image={conversation.other.image} />
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-ink">{conversation.other.name}</h2>
          <p className="text-xs text-ink-500">
            {conversation.sellerId === thread.userId ? "Buyer" : "Seller"}
          </p>
        </div>
      </header>
      <ListingContext conversation={conversation} />
      {live === false ? (
        <p role="status" className="flex items-center gap-2 bg-warning-tint px-4 py-1.5 text-xs text-warning">
          <WifiOff className="size-3.5" aria-hidden="true" />
          Live updates are off. Checking for new messages every few seconds.
        </p>
      ) : null}
      <MessageList
        messages={thread.messages}
        userId={thread.userId}
        hasEarlier={thread.hasEarlier}
        onLoadEarlier={thread.loadEarlier}
      />
      <MessageComposer onSend={thread.send} />
    </div>
  );
}
