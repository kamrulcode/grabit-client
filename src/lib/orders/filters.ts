import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/api/services/orders";

/** URL contract for `/dashboard/user/orders` (docs/05 §19). */
export interface OrderFilters {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  search?: string;
  page: number;
}

export const ORDERS_PATH = "/dashboard/user/orders";
/** A seller's own buying, and what they sold (docs/05 §30–31). */
export const PURCHASES_PATH = "/dashboard/seller/purchases";
export const SALES_PATH = "/dashboard/seller/sales";
export const ORDERS_PAGE_SIZE = 10;

type Params = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** Unknown values are dropped rather than forwarded to the API. */
export function parseOrderFilters(params: Params): OrderFilters {
  const status = ORDER_STATUSES.find((value) => value === first(params.status));
  const paymentStatus = PAYMENT_STATUSES.find(
    (value) => value === first(params.paymentStatus),
  );
  const search = first(params.search).slice(0, 100);
  const page = Number(first(params.page));

  return {
    ...(status ? { status } : {}),
    ...(paymentStatus ? { paymentStatus } : {}),
    ...(search ? { search } : {}),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

export function hasOrderFilters(filters: OrderFilters): boolean {
  return Boolean(filters.status || filters.paymentStatus || filters.search);
}

/** A change to any filter returns to page 1; only paging keeps the rest. */
export function ordersHref(
  filters: OrderFilters,
  changes: Partial<OrderFilters> = {},
  basePath: string = ORDERS_PATH,
): string {
  const next = { ...filters, page: 1, ...changes };
  const query = new URLSearchParams();

  if (next.status) query.set("status", next.status);
  if (next.paymentStatus) query.set("paymentStatus", next.paymentStatus);
  if (next.search) query.set("search", next.search);
  if (next.page > 1) query.set("page", String(next.page));

  const qs = query.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
