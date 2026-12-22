import type { ReactNode } from "react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { requireSession } from "@/lib/auth-guard";

/**
 * Dashboard shell and the first guard in the chain (docs/05 §3).
 *
 * This layout runs on the server for every /dashboard/** request, so the
 * session is resolved before any HTML is produced. Signed-out visitors are
 * redirected to /login with `?next=` pointing back here; banned accounts are
 * sent to /login?reason=banned. Role checks happen one level down, in each
 * role segment, because only those segments know which role they belong to.
 *
 * Because this is a Server Component there is no "session loading" render to
 * misinterpret — which is exactly why refreshing a private route keeps a
 * signed-in user on the page instead of bouncing them to /login.
 */
export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireSession("/dashboard");

  const roleLabel =
    user.role === "admin" ? "Admin" : user.role === "seller" ? "Seller" : "Buyer";

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />

          <span className="ml-1 rounded-sm bg-primary-tint px-2 py-0.5 text-overline uppercase text-primary">
            {roleLabel}
          </span>

          <div className="ml-auto flex items-center gap-2">
            <Link
              href="/"
              className="hidden rounded-md px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-secondary hover:text-ink sm:inline-flex"
            >
              Back to Grabit
            </Link>
            <ThemeToggle />
            <SignOutButton className="hidden sm:inline-flex" />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        {children}
      </main>
    </div>
  );
}
