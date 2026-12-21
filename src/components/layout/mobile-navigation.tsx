"use client";

import Link from "next/link";
import { Menu, Search } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { Button, buttonVariants } from "@/components/ui/button";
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

/**
 * The only client component in the header — it owns the drawer's open state.
 * Everything else in the navbar stays server-rendered.
 */
export function MobileNavigation() {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open navigation menu"
            className="lg:hidden"
          />
        }
      >
        <Menu className="size-5" aria-hidden="true" />
      </SheetTrigger>

      <SheetContent side="right" className="w-full gap-0 bg-paper sm:max-w-sm">
        <SheetHeader className="border-b border-line px-5 py-4">
          <SheetTitle className="sr-only">Grabit navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Browse listings, categories and seller options.
          </SheetDescription>
          <Logo />
        </SheetHeader>

        <div className="border-b border-line p-5">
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
              type="search"
              placeholder="Search listings"
              className="pl-9"
            />
          </div>
        </div>

        <nav aria-label="Mobile" className="p-5">
          <ul className="flex flex-col gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-md px-3 py-3 text-base font-medium text-ink transition-colors hover:bg-secondary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <SheetFooter className="border-t border-line p-5">
          <Link href="/login" className={buttonVariants({ variant: "outline" })}>
            Log in
          </Link>
          <Link href="/register" className={buttonVariants()}>
            Start selling
          </Link>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
