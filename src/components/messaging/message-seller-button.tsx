"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, MessageSquare } from "lucide-react";
import { toast } from "sonner";

import { Button, buttonVariants } from "@/components/ui/button";
import { messagesService } from "@/lib/api";
import { toUserMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

/** Opens the chat about a listing; guests are sent to log in first. */
export function MessageSellerButton({
  listingId,
  role,
}: {
  listingId: string;
  role: "user" | "seller" | null;
}) {
  const router = useRouter();
  const [opening, setOpening] = useState(false);
  const className = cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full");
  const label = (
    <>
      {opening ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <MessageSquare className="size-4" aria-hidden="true" />
      )}
      Message seller
    </>
  );

  if (!role) {
    return (
      <Link href={`/login?next=${encodeURIComponent(`/listings/${listingId}`)}`} className={className}>
        {label}
      </Link>
    );
  }

  async function open() {
    setOpening(true);
    try {
      const id = await messagesService.start(listingId);
      router.push(`/dashboard/${role}/messages?c=${id}`);
    } catch (error) {
      toast.error(toUserMessage(error));
      setOpening(false);
    }
  }

  return (
    <Button type="button" variant="outline" size="lg" disabled={opening} onClick={open} className="w-full">
      {label}
    </Button>
  );
}
