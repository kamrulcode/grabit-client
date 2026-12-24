import Link from "next/link";
import { Search } from "lucide-react";

import { AuthNavActions } from "@/components/auth/auth-nav-actions";
import { MobileHeaderActions } from "@/components/layout/mobile-header-actions";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { NavLinks } from "@/components/layout/nav-links";
import { StartSellingButton } from "@/components/layout/start-selling-button";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function Navbar() {
  return (
    <>
      <header className="sticky top-0 z-50 border-b border-line bg-paper/92 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
          <Logo className="shrink-0" />

          <NavLinks />

          {/*
            A plain GET form to /listings. The browse page reads `?search=`
            from the URL (docs/05 §5), so this works the moment that route
            lands — and degrades to a normal navigation without JavaScript.
          */}
          <form
            action="/listings"
            role="search"
            className="ml-auto hidden min-w-0 max-w-xs flex-1 md:block"
          >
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
                name="search"
                type="search"
                placeholder="Search listings"
                className="h-10 pl-9"
              />
            </div>
          </form>

          <div className="ml-auto flex items-center gap-1 md:ml-0 md:gap-2">
            <Link
              href="/listings"
              aria-label="Search listings"
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "max-[23rem]:hidden md:hidden")}
            >
              <Search className="size-5" aria-hidden="true" />
            </Link>

            <StartSellingButton className="hidden h-10 px-3 sm:inline-flex md:px-4" />

            <ThemeToggle />

            <AuthNavActions />

            <MobileNavigation triggerClassName="xl:hidden" />
          </div>
        </div>
      </header>
      <MobileHeaderActions className="pt-3" />
    </>
  );
}
