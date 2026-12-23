"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { listingsService, toUserMessage } from "@/lib/api";

export function DeleteListingButton({
  listingId,
  title,
}: {
  listingId: string;
  title: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  const sending = useRef(false);

  async function remove() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);

    try {
      await listingsService.remove(listingId);
      setDone(true);
      setOpen(false);
      toast.success("Listing deleted");
      startRefresh(() => router.refresh());
    } catch (error) {
      toast.error("Couldn't delete the listing", {
        description: toUserMessage(error),
      });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={done || refreshing}
        aria-label={`Delete ${title}`}
        onClick={() => setOpen(true)}
      >
        <Trash2 className="size-4" aria-hidden="true" />
        Delete
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => (busy ? undefined : setOpen(next))}
        title="Delete this listing?"
        description={`“${title}” will be removed from Grabit. Past orders keep their record of it.`}
      >
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={busy}
            onClick={() => void remove()}
          >
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            Delete listing
          </Button>
        </div>
      </Dialog>
    </>
  );
}
