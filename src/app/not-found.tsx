import Link from "next/link";
import { Compass, Search } from "lucide-react";

import { StatusPanel } from "@/components/feedback/status-panel";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

/**
 * Global 404 — docs/05 §17.
 *
 * Keeps the navbar and footer so a lost visitor can navigate out rather than
 * dead-ending. This file sits outside the route groups (Next only honours a
 * root `not-found` for unmatched URLs), so it pulls in the marketing shell
 * itself instead of inheriting it.
 */
export default function NotFound() {
  return (
    <>
      <Navbar />

      <main id="main" className="flex-1">
        <StatusPanel
          icon={Compass}
          title="We couldn't find that page"
          description="The link may be broken, or the listing may have been removed. Try a search, or head back to the marketplace."
          eyebrow="404"
          actions={
            <>
              <Link href="/listings" className={buttonVariants()}>
                Browse listings
              </Link>
              <Link href="/" className={buttonVariants({ variant: "outline" })}>
                Back to homepage
              </Link>
            </>
          }
        >
          <form action="/listings" className="mt-8 w-full max-w-sm">
            <label htmlFor="notfound-search" className="sr-only">
              Search listings
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
                aria-hidden="true"
              />
              <Input
                id="notfound-search"
                name="search"
                type="search"
                placeholder="Search for something else"
                className={cn("pl-9")}
              />
            </div>
          </form>
        </StatusPanel>
      </main>

      <Footer />
    </>
  );
}
