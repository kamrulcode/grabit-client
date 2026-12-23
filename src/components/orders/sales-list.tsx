import Link from "next/link";

import { OrderThumbnail } from "@/components/orders/order-thumbnail";
import { SaleActions } from "@/components/orders/sale-actions";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import type { Order } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/format";
import { initialsFor } from "@/lib/initials";
import { SALES_PATH } from "@/lib/orders/filters";

function Item({ order }: { order: Order }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <OrderThumbnail image={order.image} />
      <div className="min-w-0">
        <p className="line-clamp-2 break-words font-medium text-ink">{order.title}</p>
        <p className="break-all font-mono text-xs text-ink-500">#{order.id}</p>
      </div>
    </div>
  );
}

function Buyer({ order }: { order: Order }) {
  const name = order.buyer?.name ?? "Unknown buyer";

  return (
    <div className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-tint text-xs font-semibold text-primary"
      >
        {initialsFor(order.buyer?.name)}
      </span>
      <div className="min-w-0">
        <p className="break-words text-sm font-medium text-ink">{name}</p>
        {order.shipTo.length > 0 ? (
          <details className="text-xs text-ink-500">
            <summary className="cursor-pointer text-primary">Ship to</summary>
            <address className="mt-1 not-italic">
              {order.shipTo.map((line) => (
                <span key={line} className="block">{line}</span>
              ))}
            </address>
          </details>
        ) : null}
      </div>
    </div>
  );
}

function ViewLink({ order }: { order: Order }) {
  return (
    <Link
      href={`${SALES_PATH}/${order.id}`}
      aria-label={`View details of sale of ${order.title}`}
      className={buttonVariants({ variant: "outline", size: "sm" })}
    >
      View details
    </Link>
  );
}

/** Cards on phones, a table from `md` (docs/05 §30). */
export function SalesList({ orders }: { orders: Order[] }) {
  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {orders.map((order) => (
          <li key={order.id} className="rounded-md border border-line bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <Buyer order={order} />
              <div className="flex flex-wrap gap-1.5">
                <StatusBadge status={order.status} />
                <StatusBadge status={order.paymentStatus} />
              </div>
            </div>
            <div className="mt-3">
              <Item order={order} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-mono font-semibold text-ink">{formatTaka(order.amount)}</span>
              <span className="text-xs text-ink-500">{formatDate(order.createdAt)}</span>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              <SaleActions order={order} buttonClassName="h-10 w-full" />
              <ViewLink order={order} />
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-md border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper-200 text-xs text-ink-500">
            <tr>
              <th scope="col" className="px-3 py-3 font-semibold">Order</th>
              <th scope="col" className="px-3 py-3 font-semibold">Buyer</th>
              <th scope="col" className="px-3 py-3 font-semibold">Amount</th>
              <th scope="col" className="hidden px-3 py-3 font-semibold xl:table-cell">Payment</th>
              <th scope="col" className="px-3 py-3 font-semibold">Status</th>
              <th scope="col" className="hidden px-3 py-3 font-semibold xl:table-cell">Date</th>
              <th scope="col" className="px-3 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="w-full min-w-40 max-w-0 px-3 py-3">
                  <Item order={order} />
                </td>
                <td className="min-w-28 px-3 py-3">
                  <Buyer order={order} />
                </td>
                <td className="whitespace-nowrap px-3 py-3 font-mono text-ink">
                  {formatTaka(order.amount)}
                </td>
                <td className="hidden px-3 py-3 xl:table-cell">
                  <StatusBadge status={order.paymentStatus} />
                </td>
                <td className="px-3 py-3">
                  <StatusBadge status={order.status} />
                </td>
                <td className="hidden whitespace-nowrap px-3 py-3 text-ink-700 xl:table-cell">
                  {formatDate(order.createdAt)}
                </td>
                <td className="px-3 py-3">
                  <div className="flex flex-col items-end gap-2">
                    <SaleActions order={order} />
                    <ViewLink order={order} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
