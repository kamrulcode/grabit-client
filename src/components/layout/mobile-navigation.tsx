"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";

import { AuthNavActions } from "@/components/auth/auth-nav-actions";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { mainNav } from "@/config/site";
import { isNavItemActive } from "@/lib/nav";

/**
 * Mobile navigation drawer (docs/04 §6.6): search pinned at the top, the main
 * links stacked, and the auth actions pinned at the bottom.
 *
 * The only client component in the header — it owns the drawer's open state.
 * Everything else in the navbar stays server-rendered.
 */
export function MobileNavigation({
  triggerClassName = "lg:hidden",
}: {
  /** Which breakpoint hides the menu button, matching the header's links. */
  triggerClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  /**
   * Close the drawer when any link inside it is followed — otherwise it stays
   * open on top of the page the visitor just moved to. One delegated handler
   * covers the nav list and the account links `AuthNavActions` renders,
   * without threading a callback through every child.
   */
  function handleContentClick(event: React.MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a[href]")) {
      setOpen(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className={triggerClassName}
          />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent
        side="right"
        onClick={handleContentClick}
        className="flex w-full flex-col gap-0 overflow-y-auto bg-paper sm:max-w-sm"
      >
        <SheetHeader className="border-b border-line px-5 py-4">
          <SheetTitle className="sr-only">Grabit navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Search, browse categories and reach your account.
          </SheetDescription>
          <Logo />
        </SheetHeader>

        <form action="/listings" role="search" className="border-b border-line p-5">
          <label htmlFor="mobile-search" className="sr-only">
            Search listings
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
              aria-hidden="true"
            />
            <Input
              id="mobile-search"
              name="search"
              type="search"
              placeholder="Search listings"
              className="pl-9"
            />
          </div>
        </form>

        <nav aria-label="Mobile" className="p-5">
          <ul className="flex flex-col gap-1">
            {mainNav.map((item) => {
              const isActive = isNavItemActive(item.href, pathname);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={
                      isActive
                        ? "block rounded-md bg-primary-tint px-3 py-3 text-base font-semibold text-primary"
                        : "block rounded-md px-3 py-3 text-base font-medium text-ink transition-colors hover:bg-secondary"
                    }
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <SheetFooter className="mt-auto border-t border-line p-5">
          <AuthNavActions variant="mobile" />
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
