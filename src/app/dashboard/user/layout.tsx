import { Suspense, type ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { UserMenu } from "@/components/auth/user-menu";
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar";
import { NotificationMenu } from "@/components/dashboard/notification-menu";
import { DashboardPageTitle } from "@/components/dashboard/page-title";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { notificationsService } from "@/lib/api";
import { getSessionUser, requireRole } from "@/lib/auth-guard";
import { apiSessionOptions } from "@/lib/dashboard/api-session";
import { loadSection } from "@/lib/dashboard/load";

async function Notifications() {
  const unread = await loadSection(async () =>
    notificationsService.unreadCount(await apiSessionOptions()),
  );

  return (
    <NotificationMenu unread={unread.status === "ok" ? unread.data : null} />
  );
}

/** Buyer shell: sidebar from `lg`, drawer below it (docs/05 §17). */
export default async function BuyerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Approval turns a buyer into a seller, so their application page hands
  // them on rather than refusing them (docs/05 §23).
  const path = (await headers()).get("x-pathname");
  if (
    path?.startsWith("/dashboard/user/become-seller") &&
    (await getSessionUser())?.role === "seller"
  ) {
    redirect("/dashboard/seller");
  }

  const user = await requireRole("user", "/dashboard/user");

  return (
    <div className="min-h-dvh bg-paper lg:pl-64">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col overflow-y-auto border-r border-line bg-paper-200 lg:flex">
        <div className="flex h-18 shrink-0 items-center border-b border-line px-6">
          <Logo />
        </div>
        <SidebarNav />
      </aside>

      <header className="sticky top-0 z-40 flex h-18 items-center gap-2 border-b border-line bg-paper/92 px-4 backdrop-blur-md sm:gap-3 sm:px-6 lg:px-8">
        <MobileSidebar />
        <DashboardPageTitle />

        <div className="ml-auto flex items-center gap-2">
          <Suspense fallback={<NotificationMenu unread={null} />}>
            <Notifications />
          </Suspense>
          <ThemeToggle />
          <UserMenu user={user} />
        </div>
      </header>

      <main id="main" className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
