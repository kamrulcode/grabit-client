import Link from "next/link";

import { OrderActions } from "@/components/orders/order-actions";
import { OrderThumbnail } from "@/components/orders/order-thumbnail";
import { StatusBadge } from "@/components/shared/status-badge";
import { buttonVariants } from "@/components/ui/button";
import type { Order } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/format";
import { ORDERS_PATH } from "@/lib/orders/filters";

function Title({ order }: { order: Order }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <OrderThumbnail image={order.image} />
      <div className="min-w-0">
        <p className="line-clamp-2 font-medium text-ink">{order.title}</p>
        <p className="break-all font-mono text-xs text-ink-500">#{order.id}</p>
      </div>
    </div>
  );
}

function Actions({ order, basePath }: { order: Order; basePath: string }) {
  return (
    <>
      <Link
        href={`${basePath}/${order.id}`}
        aria-label={`View details of order for ${order.title}`}
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        View details
      </Link>
      <OrderActions order={order} />
    </>
  );
}

/** Cards on phones, a table from `md` (docs/05 §19). */
export function OrderList({
  orders,
  basePath = ORDERS_PATH,
}: {
  orders: Order[];
  basePath?: string;
}) {
  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {orders.map((order) => (
          <li
            key={order.id}
            className="rounded-md border border-line bg-surface p-4"
          >
            <Title order={order} />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={order.status} />
              <StatusBadge status={order.paymentStatus} />
              <span className="text-xs text-ink-500">
                {formatDate(order.createdAt)}
              </span>
            </div>
            <p className="mt-3 font-mono font-semibold text-ink">
              {formatTaka(order.amount)}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Actions order={order} basePath={basePath} />
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-md border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper-200 text-xs text-ink-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Order</th>
              <th scope="col" className="hidden px-4 py-3 font-semibold xl:table-cell">Date</th>
              <th scope="col" className="px-4 py-3 font-semibold">Amount</th>
              <th scope="col" className="hidden px-4 py-3 font-semibold xl:table-cell">Payment</th>
              <th scope="col" className="px-4 py-3 font-semibold">Status</th>
              <th scope="col" className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="w-full min-w-56 max-w-0 px-4 py-3">
                  <Title order={order} />
                </td>
                <td className="hidden whitespace-nowrap px-4 py-3 text-ink-700 xl:table-cell">
                  {formatDate(order.createdAt)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 font-mono text-ink">
                  {formatTaka(order.amount)}
                </td>
                <td className="hidden px-4 py-3 xl:table-cell">
                  <StatusBadge status={order.paymentStatus} />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col items-end gap-2">
                    <Actions order={order} basePath={basePath} />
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
