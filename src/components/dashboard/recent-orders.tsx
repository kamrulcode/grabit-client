import Image from "next/image";
import { Package } from "lucide-react";

import { OrderDetails } from "@/components/dashboard/order-details";
import { SectionProblem } from "@/components/dashboard/section-problem";
import { EmptyState } from "@/components/feedback/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { ordersService, type Order } from "@/lib/api";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";
import { formatDate, formatTaka } from "@/lib/format";

/** Hosts next.config.ts allows; any other image would break the render. */
const IMAGE_HOSTS = ["https://res.cloudinary.com/", "https://images.unsplash.com/"];

function Thumbnail({ order }: { order: Order }) {
  const src = IMAGE_HOSTS.some((host) => order.image?.startsWith(host))
    ? order.image
    : null;

  return (
    <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-paper-200 text-ink-300">
      {src ? (
        <Image src={src} alt="" fill sizes="48px" className="object-cover" />
      ) : (
        <Package className="size-5" aria-hidden="true" />
      )}
    </span>
  );
}

function Title({ order }: { order: Order }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Thumbnail order={order} />
      <div className="min-w-0">
        <p className="line-clamp-2 font-medium text-ink">{order.title}</p>
        <p className="font-mono text-xs text-ink-500">#{order.id.slice(-8)}</p>
      </div>
    </div>
  );
}

function OrderList({ orders }: { orders: Order[] }) {
  return (
    <>
      {/* Cards on phones, a table from `md` (docs/05 §19). */}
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
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="font-mono font-semibold text-ink">
                {formatTaka(order.amount)}
              </span>
              <OrderDetails order={order} />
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
                <span className="sr-only">Details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((order) => (
              <tr key={order.id}>
                <td className="w-full max-w-0 px-4 py-3">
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
                <td className="px-4 py-3 text-right">
                  <OrderDetails order={order} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export async function RecentOrders() {
  const orders = await loadSection(async () =>
    ordersService.mine({ limit: 5 }, await apiSessionOptions()),
  );

  if (orders.status !== "ok") {
    return <SectionProblem status={orders.status} icon={Package} what="orders" />;
  }

  if (orders.data.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="When you buy something, it will show up here."
        action={{ label: "Browse listings", href: "/listings" }}
      />
    );
  }

  return <OrderList orders={orders.data} />;
}
