import Link from "next/link";
import { Search } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/api";
import {
  hasOrderFilters,
  ORDERS_PATH,
  ordersHref,
  type OrderFilters,
} from "@/lib/orders/filters";
import { cn } from "@/lib/utils";

/**
 * Status tabs are links and search is a GET form, so every view has its own
 * URL and works without JavaScript.
 */
export function OrderFilterBar({
  filters,
  basePath = ORDERS_PATH,
}: {
  filters: OrderFilters;
  /** The list these filters belong to. */
  basePath?: string;
}) {
  const tabs = [undefined, ...ORDER_STATUSES];

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Filter by order status" className="-mx-1 overflow-x-auto">
        <ul className="flex gap-2 px-1 py-1">
          {tabs.map((status) => {
            const active = filters.status === status;

            return (
              <li key={status ?? "all"}>
                <Link
                  href={ordersHref(filters, { status }, basePath)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "block whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-medium capitalize transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-line bg-surface text-ink-700 hover:text-ink",
                  )}
                >
                  {status ?? "All"}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Keyed so the fields follow the URL after "Clear" or Back. */}
      <form
        key={ordersHref(filters, {}, basePath)}
        action={basePath}
        role="search"
        className="flex flex-col gap-2 sm:flex-row"
      >
        {filters.status ? (
          <input type="hidden" name="status" value={filters.status} />
        ) : null}

        <div className="relative flex-1">
          <label htmlFor="order-search" className="sr-only">
            Search by order ID or item title
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
            aria-hidden="true"
          />
          <Input
            id="order-search"
            name="search"
            type="search"
            maxLength={100}
            defaultValue={filters.search}
            placeholder="Order ID or item title"
            className="h-10 pl-9"
          />
        </div>

        <label htmlFor="order-payment" className="sr-only">
          Payment status
        </label>
        <select
          id="order-payment"
          name="paymentStatus"
          defaultValue={filters.paymentStatus ?? ""}
          className="h-10 rounded-md border border-input bg-secondary px-3 text-sm capitalize text-ink"
        >
          <option value="">Any payment</option>
          {PAYMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <Button type="submit" className="h-10">
          Apply
        </Button>
        {hasOrderFilters(filters) ? (
          <Link
            href={basePath}
            className={cn(buttonVariants({ variant: "ghost" }), "h-10")}
          >
            Clear
          </Link>
        ) : null}
      </form>
    </div>
  );
}
