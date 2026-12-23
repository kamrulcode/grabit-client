"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { paymentsService } from "@/lib/api";
import { actionErrorMessage } from "@/lib/orders/outcome";

type Receipt =
  | { status: "closed" }
  | { status: "loading" }
  | { status: "ready"; url: string; canPreview: boolean }
  | { status: "error"; message: string };

/** Previews the server's PDF invoice and offers it as a download. */
export function ReceiptButton({
  orderId,
  title,
  className,
}: {
  orderId: string;
  title: string;
  className?: string;
}) {
  const [receipt, setReceipt] = useState<Receipt>({ status: "closed" });
  /** Lets a reply that arrives after closing be ignored. */
  const request = useRef(0);
  const url = receipt.status === "ready" ? receipt.url : null;

  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  async function open() {
    const current = ++request.current;
    setReceipt({ status: "loading" });
    try {
      const file = await paymentsService.receiptPdf(orderId);
      if (current !== request.current) return;
      setReceipt({
        status: "ready",
        url: URL.createObjectURL(file),
        // Most phone browsers can't draw a PDF inside a page.
        canPreview: navigator.pdfViewerEnabled !== false,
      });
    } catch (error) {
      if (current !== request.current) return;
      setReceipt({ status: "error", message: actionErrorMessage(error, "Receipt download") });
    }
  }

  function close() {
    request.current++;
    setReceipt({ status: "closed" });
  }

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className={className}
        aria-label={`View receipt for ${title}`}
        onClick={() => void open()}
      >
        <FileText className="size-4" aria-hidden="true" />
        Receipt
      </Button>

      <Dialog
        open={receipt.status !== "closed"}
        onOpenChange={(next) => {
          if (!next) close();
        }}
        title="Payment receipt"
        description={title}
        className="max-w-2xl"
      >
        <div className="mt-4">
          {receipt.status === "loading" ? (
            <div role="status" aria-label="Loading receipt">
              <Skeleton className="h-[55dvh]" />
              <p className="mt-2 flex items-center gap-2 text-sm text-ink-500">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Preparing your receipt
              </p>
            </div>
          ) : null}
          {receipt.status === "error" ? (
            <p role="alert" className="rounded-md bg-danger-tint px-3 py-2 text-sm text-danger">
              {receipt.message}
            </p>
          ) : null}
          {receipt.status === "ready" ? (
            receipt.canPreview ? (
              <iframe
                // Fit the page to the width, without the thumbnail strip.
                src={`${receipt.url}#view=FitH&navpanes=0`}
                title={`Receipt preview for ${title}`}
                className="h-[55dvh] w-full rounded-md border border-line bg-white"
              />
            ) : (
              <p className="rounded-md bg-paper-200 px-3 py-6 text-center text-sm text-ink-700">
                This browser can&apos;t preview PDFs. Download the receipt to read it.
              </p>
            )
          ) : null}
        </div>

        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="ghost" onClick={close}>
            Close
          </Button>
          {receipt.status === "error" ? (
            <Button type="button" onClick={() => void open()}>
              Try again
            </Button>
          ) : null}
          {receipt.status === "ready" ? (
            <a href={receipt.url} download={`grabit-receipt-${orderId}.pdf`} className={buttonVariants()}>
              <Download className="size-4" aria-hidden="true" />
              Download PDF
            </a>
          ) : null}
        </div>
      </Dialog>
    </>
  );
}
