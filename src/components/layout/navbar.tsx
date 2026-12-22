import Link from "next/link";
import { Search } from "lucide-react";

import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { mainNav } from "@/config/site";
import { cn } from "@/lib/utils";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/92 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Logo className="shrink-0" />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-md px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-secondary hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Search entry point. Submitting is not wired up yet. */}
        <div className="ml-auto hidden max-w-xs flex-1 md:block">
          <label htmlFor="navbar-search" className="sr-only">
            Search listings
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
              aria-hidden="true"
            />
            <Input
              id="navbar-search"
              type="search"
              placeholder="Search listings"
              className="h-10 pl-9"
            />
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link
            href="/listings"
            aria-label="Search listings"
            className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "md:hidden")}
          >
            <Search className="size-5" aria-hidden="true" />
          </Link>

          <ThemeToggle />

          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "hidden sm:inline-flex",
            )}
          >
            Log in
          </Link>

          <Link
            href="/register"
            className={cn(buttonVariants({ size: "sm" }), "hidden sm:inline-flex")}
          >
            Start selling
          </Link>

          <MobileNavigation />
        </div>
      </div>
    </header>
  );
}
