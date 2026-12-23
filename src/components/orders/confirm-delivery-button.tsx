"use client";

import { CheckCircle2 } from "lucide-react";

import { OrderStepButton } from "@/components/orders/order-step-button";
import { ordersService } from "@/lib/api";

/** The buyer normally does this; a seller may for a hand-to-hand delivery. */
const WORDING = {
  buyer: {
    label: "Confirm delivery",
    done: "Confirmed",
    title: "Confirm delivery?",
    description: (item: string) =>
      `Only confirm once you have “${item}” in hand. This can't be undone.`,
    confirm: "Yes, I received it",
    success: "Delivery confirmed",
  },
  seller: {
    label: "Mark as delivered",
    done: "Delivered",
    title: "Mark as delivered?",
    description: (item: string) =>
      `Only do this once the buyer has “${item}”. This can't be undone.`,
    confirm: "Yes, it was delivered",
    success: "Order marked as delivered",
  },
};

export function ConfirmDeliveryButton({
  orderId,
  title,
  className,
  by = "buyer",
}: {
  orderId: string;
  title: string;
  className?: string;
  by?: keyof typeof WORDING;
}) {
  const wording = WORDING[by];

  return (
    <OrderStepButton
      label={wording.label}
      doneLabel={wording.done}
      icon={CheckCircle2}
      ariaLabel={`${wording.label}: ${title}`}
      className={className}
      dialogTitle={wording.title}
      dialogDescription={wording.description(title)}
      confirmLabel={wording.confirm}
      successMessage={wording.success}
      failureTitle="Couldn't confirm delivery"
      action="Confirming delivery"
      run={() => ordersService.confirmDelivery(orderId)}
    />
  );
}
