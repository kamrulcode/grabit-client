import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
  listingsHref,
  paginationRange,
  resultRangeLabel,
  type ListingFilters as Filters,
} from "@/lib/listing-filters";
import { cn } from "@/lib/utils";

/**
 * Numbered pagination (docs/05 §5).
 *
 * Plain links, not buttons: each page is a real URL, so it can be shared,
 * opened in a new tab, and crawled — and it works without JavaScript. The
 * `#results` fragment scrolls to the top of the grid rather than the page,
 * as the spec asks.
 */
export function ListingPagination({
  filters,
  total,
  totalPages,
}: {
  filters: Filters;
  total: number;
  totalPages: number;
}) {
  const { page, limit } = filters;
  const pages = paginationRange(page, totalPages);

  return (
    <nav
      aria-label="Listing pages"
      className="mt-10 flex flex-col items-center gap-4 border-t border-line pt-8 sm:flex-row sm:justify-between"
    >
      <p className="font-mono text-xs tabular-nums text-ink-500">
        {resultRangeLabel(page, limit, total)}
      </p>

      {totalPages > 1 ? (
        <ul className="flex items-center gap-1">
          <li>
            <PageLink
              href={`${listingsHref(filters, { page: page - 1 })}#results`}
              disabled={page <= 1}
              label="Previous page"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </PageLink>
          </li>

          {pages.map((value, index) =>
            value === null ? (
              <li
                key={`gap-${index}`}
                aria-hidden="true"
                className="px-1 text-sm text-ink-300"
              >
                …
              </li>
            ) : (
              <li key={value}>
                <PageLink
                  href={`${listingsHref(filters, { page: value })}#results`}
                  current={value === page}
                  label={`Page ${value}`}
                >
                  <span className="font-mono text-sm tabular-nums">{value}</span>
                </PageLink>
              </li>
            ),
          )}

          <li>
            <PageLink
              href={`${listingsHref(filters, { page: page + 1 })}#results`}
              disabled={page >= totalPages}
              label="Next page"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </PageLink>
          </li>
        </ul>
      ) : null}
    </nav>
  );
}

function PageLink({
  href,
  children,
  label,
  current = false,
  disabled = false,
}: {
  href: string;
  children: React.ReactNode;
  label: string;
  current?: boolean;
  disabled?: boolean;
}) {
  const classes = cn(
    "grid size-10 place-items-center rounded-md border text-sm transition-colors",
    current
      ? "border-primary bg-primary text-primary-foreground font-semibold"
      : "border-line bg-surface text-ink-700 hover:border-ink-300 hover:text-ink",
    disabled && "pointer-events-none opacity-40",
  );

  if (disabled) {
    return (
      <span aria-disabled="true" aria-label={label} className={classes}>
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={current ? "page" : undefined}
      className={classes}
      scroll={false}
    >
      {children}
    </Link>
  );
}
