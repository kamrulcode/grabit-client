import type { Metadata } from "next";

import { Inbox } from "@/components/messaging/inbox";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Messages",
};

export default async function SellerMessagesPage() {
  await requireRole("seller", "/dashboard/seller/messages");

  return <Inbox />;
}
