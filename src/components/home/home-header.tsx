import { Suspense } from "react";
import Link from "next/link";
import { ChevronDown, LayoutGrid, Search, ShieldCheck } from "lucide-react";

import { HomeAccountIcons } from "@/components/home/home-header-actions";
import { HomeLogo } from "@/components/home/home-logo";
import { homeContainer } from "@/components/home/styles";
import { MobileHeaderActions } from "@/components/layout/mobile-header-actions";
import { MobileNavigation } from "@/components/layout/mobile-navigation";
import { StartSellingButton } from "@/components/layout/start-selling-button";
import { mainNav } from "@/config/site";
import { categoriesService } from "@/lib/api";
import { isNavItemActive } from "@/lib/nav";
import { cn } from "@/lib/utils";

function CategorySelect({ options }: { options: { id: string; name: string }[] }) {
  return (
    <div className="relative shrink-0 border-r border-line">
      <label htmlFor="header-category" className="sr-only">
        Category
      </label>
      <select
        id="header-category"
        name="category"
        defaultValue=""
        className="h-9 w-32 appearance-none truncate rounded-l-full bg-transparent pl-4 pr-8 text-xs font-semibold text-ink"
      >
        <option value="">Categories</option>
        {options.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-ink-500"
        aria-hidden="true"
      />
    </div>
  );
}

/** Left with "Categories" alone when the list can't be read. */
async function CategoryOptions() {
  const categories = await categoriesService
    .list({ limit: 50 }, { next: { revalidate: 300 }, anonymous: true })
    .catch(() => []);
  return <CategorySelect options={categories} />;
}

/**
 * The home page's own header: top bar, search row and navigation row. The
 * other public pages keep `components/layout/navbar.tsx`.
 */
export function HomeHeader() {
  return (
    <>
      <div className="bg-topbar text-[#faf8f4]">
        <div
          className={cn(
            homeContainer,
            "flex h-8 items-center justify-between gap-4 text-[0.6875rem]",
          )}
        >
          <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider">
            <ShieldCheck className="size-3.5 text-brand" aria-hidden="true" />
            Verified sellers · moderated listings
          </p>
          <p className="hidden text-[#bacad4] lg:block">
            A community marketplace for pre-owned goods
          </p>
          <ul className="hidden items-center gap-5 sm:flex">
            <li>
              <Link href="/about" className="hover:text-brand">
                About
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-brand">
                Contact
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <header className="sticky top-0 z-50 bg-surface">
        <div
          className={cn(
            homeContainer,
            "flex flex-wrap items-center justify-between gap-x-2 py-2 sm:gap-x-4 lg:h-16 lg:flex-nowrap lg:py-0",
          )}
        >
          <div className="flex h-12 items-center">
            <HomeLogo />
          </div>

          {/* Search and Start selling stay together; below lg they wrap. */}
          <div className="order-last flex w-full items-center justify-center gap-2 lg:order-none lg:w-auto lg:min-w-0 lg:flex-1">
            <form
              action="/listings"
              role="search"
              className="flex min-w-0 flex-1 items-center rounded-full bg-paper-200 p-1 lg:max-w-xl"
            >
              <Suspense fallback={<CategorySelect options={[]} />}>
                <CategoryOptions />
              </Suspense>
              <label htmlFor="header-search" className="sr-only">
                Search listings
              </label>
              <input
                id="header-search"
                name="search"
                type="search"
                placeholder="Search listings"
                className="h-9 min-w-0 flex-1 bg-transparent px-4 text-sm text-ink placeholder:text-ink-500"
              />
              <button
                type="submit"
                aria-label="Search"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-paper transition-colors hover:bg-ink-700"
              >
                <Search className="size-4" aria-hidden="true" />
              </button>
            </form>
            <StartSellingButton className="hidden px-5 sm:inline-flex" />
          </div>

          <div className="flex items-center justify-end sm:gap-1">
            <HomeAccountIcons />
            <MobileNavigation />
          </div>
        </div>
      </header>

      <MobileHeaderActions className="bg-surface" />

      <div className="hidden bg-subnav lg:block">
        <div className={cn(homeContainer, "flex h-12 items-center gap-6")}>
          <Link
            href="/categories"
            className="inline-flex h-9 items-center gap-2 rounded-md bg-ink px-4 text-xs font-semibold text-paper transition-colors hover:bg-ink-700"
          >
            <LayoutGrid className="size-3.5" aria-hidden="true" />
            Categories
          </Link>

          <nav aria-label="Main">
            <ul className="flex items-center gap-7">
              {mainNav.map((item) => {
                const active = isNavItemActive(item.href, "/");

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "text-xs font-medium text-ink underline-offset-8 hover:underline",
                        active && "underline decoration-2",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </div>
    </>
  );
}
