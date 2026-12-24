"use client";

import { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { toUserMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils";

const noSubscribe = () => () => {};

/** Save or unsave a listing: a heart on cards, a labelled button elsewhere. */
export function WishlistButton({
  listingId,
  title,
  labelled = false,
  className,
}: {
  listingId: string;
  title: string;
  labelled?: boolean;
  className?: string;
}) {
  const wishlist = useWishlist();
  const router = useRouter();
  const pathname = usePathname();

  // A card that streams in can hydrate after the session has loaded. Matching
  // the server's markup first stops the button from staying disabled.
  const hydrated = useSyncExternalStore(noSubscribe, () => true, () => false);
  const access = hydrated ? wishlist.access : "loading";

  if (access === "forbidden") return null;

  const saved = hydrated && wishlist.isSaved(listingId);

  async function change(next: boolean) {
    try {
      await wishlist.set(listingId, next);
      if (!next) {
        toast("Removed from your wishlist", {
          action: { label: "Undo", onClick: () => void change(true) },
        });
      }
    } catch (error) {
      toast.error(toUserMessage(error));
    }
  }

  function handleClick() {
    if (wishlist.access === "guest") {
      toast("Log in to save listings", {
        action: {
          label: "Log in",
          onClick: () => router.push(`/login?next=${encodeURIComponent(pathname)}`),
        },
      });
      return;
    }
    void change(!saved);
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={labelled ? "lg" : "icon"}
      disabled={access === "loading"}
      aria-pressed={saved}
      aria-label={labelled ? undefined : `${saved ? "Remove" : "Save"} ${title} ${saved ? "from" : "to"} wishlist`}
      onClick={handleClick}
      className={cn(
        labelled
          ? "w-full"
          : "size-9 rounded-full border-line bg-surface/90 text-ink-700 backdrop-blur-sm hover:bg-surface hover:text-clay-700",
        !labelled && saved && "text-clay-700",
        className,
      )}
    >
      <Heart
        className={cn("size-4", saved && "fill-clay-700 text-clay-700")}
        aria-hidden="true"
      />
      {labelled ? (saved ? "Saved to wishlist" : "Save to wishlist") : null}
    </Button>
  );
}
