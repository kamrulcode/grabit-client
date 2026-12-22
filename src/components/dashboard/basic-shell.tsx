import type { ReactNode } from "react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";

/**
 * Header-only shell for the seller and admin dashboards, until they get a
 * sidebar of their own. The buyer dashboard has one in `user/layout.tsx`.
 */
export function BasicDashboardShell({
  roleLabel,
  children,
}: {
  roleLabel: string;
  children: ReactNode;
}) {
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
