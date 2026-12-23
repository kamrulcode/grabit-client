import type { Metadata } from "next";

import { OrderDetails } from "@/components/orders/order-details";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = { title: "Order details" };

export default async function AdminOrderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireRole("admin", `/dashboard/admin/orders/${id}`);

  return (
    <OrderDetails id={id} user={user} view="admin" backHref="/dashboard/admin/orders" backLabel="All orders" />
  );
}
