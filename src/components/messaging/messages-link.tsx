"use client";

import Link from "next/link";
import { MessageSquare } from "lucide-react";

import { UnreadBadge } from "@/components/messaging/unread-badge";
import { useMessaging } from "@/components/messaging/messaging-provider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Header shortcut to the inbox, with the unread total. On a phone the header is
 * tight, so it only appears when something is waiting.
 */
export function MessagesLink({ href }: { href: string }) {
  const unread = useMessaging()?.unread ?? 0;

  return (
    <Link
      href={href}
      aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
      className={cn(
        buttonVariants({ variant: "outline", size: "icon" }),
        "relative rounded-full",
        !unread && "max-sm:hidden",
      )}
    >
      <MessageSquare className="size-4" aria-hidden="true" />
      <UnreadBadge count={unread} className="absolute -right-1 -top-1" />
    </Link>
  );
}
