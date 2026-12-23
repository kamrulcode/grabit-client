import type { Metadata } from "next";

import { Inbox } from "@/components/messaging/inbox";
import { requireRole } from "@/lib/auth-guard";

export const metadata: Metadata = {
  title: "Messages",
};

export default async function BuyerMessagesPage() {
  await requireRole("user", "/dashboard/user/messages");

  return <Inbox />;
}
