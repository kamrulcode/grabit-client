import type { Metadata } from "next";

import { NotificationCenter } from "@/components/notifications/notification-center";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function NotificationsPage({
  searchParams,
}: PageProps<"/dashboard/seller/notifications">) {
  return <NotificationCenter path="/dashboard/seller/notifications" searchParams={searchParams} />;
}
