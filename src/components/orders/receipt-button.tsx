"use client";

import { useRef, useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { paymentsService } from "@/lib/api";
import { actionErrorMessage } from "@/lib/orders/outcome";
import { receiptHtml } from "@/lib/orders/receipt";

export function ReceiptButton({
  orderId,
  title,
  className,
}: {
  orderId: string;
  title: string;
  className?: string;
}) {
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);

  async function download() {
    if (sending.current) return;
    sending.current = true;
    setBusy(true);

    try {
      const receipt = await paymentsService.receipt(orderId);
      const url = URL.createObjectURL(
        new Blob([receiptHtml(receipt)], { type: "text/html" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `grabit-receipt-${orderId}.html`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Receipt downloaded");
    } catch (error) {
      toast.error("Couldn't download the receipt", {
        description: actionErrorMessage(error, "Receipt download"),
      });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className={className}
      disabled={busy}
      aria-label={`Download receipt for ${title}`}
      onClick={() => void download()}
    >
      {busy ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Download className="size-4" aria-hidden="true" />
      )}
      Receipt
    </Button>
  );
}
