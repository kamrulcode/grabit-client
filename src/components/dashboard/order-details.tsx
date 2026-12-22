"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { StatusBadge } from "@/components/shared/status-badge";
import type { Order } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/format";

/**
 * Order details in a drawer. Everything shown already came with the list, so
 * opening it costs no request.
 */
export function OrderDetails({ order }: { order: Order }) {
  const rows = [
    { label: "Order ID", value: <span className="font-mono">{order.id}</span> },
    { label: "Placed on", value: formatDate(order.createdAt) },
    { label: "Amount", value: formatTaka(order.amount) },
    { label: "Order status", value: <StatusBadge status={order.status} /> },
    { label: "Payment", value: <StatusBadge status={order.paymentStatus} /> },
    ...(order.condition
      ? [
          {
            label: "Condition",
            value: (
              <span className="capitalize">
                {order.condition.replace("-", " ")}
              </span>
            ),
          },
        ]
      : []),
  ];

  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            aria-label={`View details of order for ${order.title}`}
          />
        }
      >
        Details
      </SheetTrigger>

      <SheetContent side="right" className="w-full overflow-y-auto bg-paper">
        <SheetHeader className="border-b border-line px-5 py-4 pr-12">
          <SheetTitle className="text-lg font-bold">{order.title}</SheetTitle>
          <SheetDescription>Order details</SheetDescription>
        </SheetHeader>

        <dl className="divide-y divide-line px-5">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4 py-3">
              <dt className="text-ink-500">{row.label}</dt>
              <dd className="min-w-0 break-all text-right text-ink">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>

        {order.shipTo.length > 0 ? (
          <div className="px-5 pb-6">
            <h3 className="font-display text-sm font-bold text-ink">
              Shipping to
            </h3>
            <address className="mt-2 not-italic text-ink-700">
              {order.shipTo.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
