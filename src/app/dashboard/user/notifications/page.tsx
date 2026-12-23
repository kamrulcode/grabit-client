import type { Metadata } from "next";

import { NotificationCenter } from "@/components/notifications/notification-center";

export const metadata: Metadata = {
  title: "Notifications",
};

export default function NotificationsPage({
  searchParams,
}: PageProps<"/dashboard/user/notifications">) {
  return <NotificationCenter path="/dashboard/user/notifications" searchParams={searchParams} />;
}
