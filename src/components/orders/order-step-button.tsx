"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Loader2, type LucideIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { isApiError } from "@/lib/api";
import { actionErrorMessage } from "@/lib/orders/outcome";

/** One confirmed, one-way step in an order's life. */
export function OrderStepButton({
  label,
  doneLabel,
  icon: Icon,
  ariaLabel,
  className,
  dialogTitle,
  dialogDescription,
  confirmLabel,
  successMessage,
  failureTitle,
  action,
  run,
  children,
}: {
  label: string;
  doneLabel: string;
  icon: LucideIcon;
  ariaLabel: string;
  className?: string;
  dialogTitle: string;
  dialogDescription: string;
  confirmLabel: string;
  successMessage: string;
  failureTitle: string;
  /** Names the step in "… isn't available yet." */
  action: string;
  run: () => Promise<void>;
  /** Extra dialog fields. */
  children?: ReactNode;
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
      await run();
      setDone(true);
      setOpen(false);
      toast.success(successMessage);
      startRefresh(() => router.refresh());
    } catch (error) {
      toast.error(failureTitle, {
        description: actionErrorMessage(error, action),
      });
      // The order moved on without us: show where it is now.
      if (isApiError(error) && error.status === 409) {
        setOpen(false);
        startRefresh(() => router.refresh());
      }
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
        aria-label={ariaLabel}
        onClick={() => setOpen(true)}
      >
        <Icon className="size-4" aria-hidden="true" />
        {done ? doneLabel : label}
      </Button>

      <Dialog
        open={open}
        onOpenChange={(next) => (busy ? undefined : setOpen(next))}
        title={dialogTitle}
        description={dialogDescription}
      >
        {children}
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
            {confirmLabel}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
