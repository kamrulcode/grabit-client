"use client";

import { useState } from "react";
import { Truck } from "lucide-react";

import { OrderStepButton } from "@/components/orders/order-step-button";
import { Input } from "@/components/ui/input";
import { ordersService } from "@/lib/api";

export function ShipOrderButton({
  orderId,
  title,
  className,
}: {
  orderId: string;
  title: string;
  className?: string;
}) {
  const [note, setNote] = useState("");
  const inputId = `tracking-${orderId}`;

  return (
    <OrderStepButton
      label="Mark as shipped"
      doneLabel="Shipped"
      icon={Truck}
      ariaLabel={`Mark as shipped: ${title}`}
      className={className}
      dialogTitle="Mark as shipped?"
      dialogDescription={`Only do this once “${title}” is on its way. This can't be undone.`}
      confirmLabel="Yes, it has shipped"
      successMessage="Order marked as shipped"
      failureTitle="Couldn't mark as shipped"
      action="Shipping"
      run={() => ordersService.ship(orderId, note.trim() || undefined)}
    >
      <div className="mt-4">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          Tracking note <span className="text-ink-500">(optional)</span>
        </label>
        <Input
          id={inputId}
          value={note}
          maxLength={300}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Courier and tracking number"
          className="mt-1.5"
        />
      </div>
    </OrderStepButton>
  );
}
