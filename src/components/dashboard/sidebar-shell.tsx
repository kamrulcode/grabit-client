import type { ReactNode } from "react";

import { UserMenu } from "@/components/auth/user-menu";
import { MobileSidebar } from "@/components/dashboard/mobile-sidebar";
import { NotificationMenu } from "@/components/dashboard/notification-menu";
import { DashboardPageTitle } from "@/components/dashboard/page-title";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { MessagesLink } from "@/components/messaging/messages-link";
import { MessagingProvider } from "@/components/messaging/messaging-provider";
import { PageTransition } from "@/components/motion/page-transition";
import { NotificationsProvider } from "@/components/notifications/notifications-provider";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import type { SessionUser } from "@/lib/auth-guard";
/**
 * Signed-in dashboard shell: sidebar from `lg`, drawer below it (docs/05 §17).
 * The navigation follows the URL.
 */
export function SidebarShell({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  return (
    <MessagingProvider key={user.id} userId={user.id}>
      <NotificationsProvider>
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

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {/* Admins moderate; they have no inbox. */}
            {user.role === "admin" ? null : (
              <MessagesLink href={`/dashboard/${user.role}/messages`} />
            )}
            <NotificationMenu href={`/dashboard/${user.role}/notifications`} />
            <ThemeToggle />
            <UserMenu user={user} />
          </div>
        </header>

        <main id="main" className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">
            <PageTransition>{children}</PageTransition>
          </div>
        </main>
      </div>
      </NotificationsProvider>
    </MessagingProvider>
  );
}
