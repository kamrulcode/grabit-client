"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { ordersService } from "@/lib/api";
import { actionErrorMessage } from "@/lib/orders/outcome";

export function ConfirmDeliveryButton({
  orderId,
  title,
  className,
}: {
  orderId: string;
  title: string;
  className?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [refreshing, startRefresh] = useTransition();
  // State updates are async; the ref stops a double click sending twice.
  const sending = useRef(false);

  async function confirm() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);

    try {
      await ordersService.confirmDelivery(orderId);
      setDone(true);
      setOpen(false);
      toast.success("Delivery confirmed");
      startRefresh(() => router.refresh());
    } catch (error) {
      toast.error("Couldn't confirm delivery", {
        description: actionErrorMessage(error, "Confirming delivery"),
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
        className={className}
        disabled={done || refreshing}
        aria-label={`Confirm delivery of ${title}`}
        onClick={() => setOpen(true)}
      >
        <CheckCircle2 className="size-4" aria-hidden="true" />
        {done ? "Confirmed" : "Confirm delivery"}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => (busy ? undefined : setOpen(next))}
        title="Confirm delivery?"
        description={`Only confirm once you have “${title}” in hand. This can't be undone.`}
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
          <Button type="button" disabled={busy} onClick={() => void confirm()}>
            {busy ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : null}
            Yes, I received it
          </Button>
        </div>
      </Dialog>
    </>
  );
}
