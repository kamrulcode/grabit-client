import { notFound, redirect } from "next/navigation";

import { ordersService } from "@/lib/api";
import { requireSession } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";

/**
 * The API's order notifications link to `/dashboard/orders/:id`, which names
 * no role. This sends each reader to their own view of the order.
 */
export default async function OrderLinkPage({ params }: PageProps<"/dashboard/orders/[id]">) {
  const { id } = await params;
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();

  const user = await requireSession(`/dashboard/orders/${id}`);
  if (user.role === "admin") redirect(`/dashboard/admin/orders/${id}`);
  if (user.role !== "seller") redirect(`/dashboard/user/orders/${id}`);

  // A seller can be on either side of an order.
  const order = await ordersService.get(id, await apiSessionOptions()).catch(() => null);
  redirect(
    order?.sellerId === user.id
      ? `/dashboard/seller/sales/${id}`
      : `/dashboard/seller/purchases/${id}`,
  );
}
