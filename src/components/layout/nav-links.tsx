"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { mainNav } from "@/config/site";
import { isNavItemActive } from "@/lib/nav";
import { cn } from "@/lib/utils";

/**
 * Desktop primary navigation. The active link gets a 2px Signal Lime
 * underline (docs/04 §6.6), which needs the current path — the one reason
 * this is a client component while the rest of the navbar is not.
 */
export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-1">
        {mainNav.map((item) => {
          const isActive = isNavItemActive(item.href, pathname);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative whitespace-nowrap rounded-md px-2 py-2 text-sm xl:px-3 font-medium transition-colors",
                  isActive
                    ? "text-ink after:absolute after:inset-x-2 after:-bottom-0.5 xl:after:inset-x-3 after:h-0.5 after:rounded-full after:bg-brand after:content-['']"
                    : "text-ink-700 hover:bg-secondary hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
