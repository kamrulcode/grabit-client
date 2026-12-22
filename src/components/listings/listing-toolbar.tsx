"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";

import { ListingFilters } from "@/components/listings/listing-filters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  SORT_OPTIONS,
  activeFilterChips,
  activeFilterCount,
  listingsHref,
  type ListingFilters as Filters,
  type SortValue,
} from "@/lib/listing-filters";

import type { CategorySummary } from "@/types";

const SEARCH_DEBOUNCE_MS = 400;

/** Debounced search box. Each settled keystroke rewrites the URL. */
export function ListingSearch({ filters }: { filters: Filters }) {
  const router = useRouter();
  const [value, setValue] = useState(filters.search);
  const [isPending, startTransition] = useTransition();
  // The last value this component pushed into the URL. State rather than a
  // ref because it is read during render, and starting it at the incoming
  // search means arriving with ?search= does not immediately rewrite it.
  const [lastCommitted, setLastCommitted] = useState(filters.search);
  const [urlSearch, setUrlSearch] = useState(filters.search);

  // Adjust state during render rather than in an effect (React's documented
  // pattern). The `lastCommitted` guard means our own debounced commit never
  // clobbers what the visitor has kept typing since — only an outside change,
  // such as back/forward or removing the search chip, resets the field.
  if (filters.search !== urlSearch) {
    setUrlSearch(filters.search);
    if (filters.search !== lastCommitted) {
      setLastCommitted(filters.search);
      setValue(filters.search);
    }
  }

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed === lastCommitted) return;

    const timer = setTimeout(() => {
      setLastCommitted(trimmed);
      startTransition(() => {
        router.replace(listingsHref(filters, { search: trimmed }), {
          scroll: false,
        });
      });
    }, SEARCH_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [value, lastCommitted, filters, router]);

  return (
    <div role="search" className="relative flex-1">
      <label htmlFor="listing-search" className="sr-only">
        Search listings
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-300"
        aria-hidden="true"
      />
      <Input
        id="listing-search"
        type="search"
        placeholder="Search listings by title or description"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="pl-9 pr-9"
      />
      {isPending ? (
        <Loader2
          className="absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-ink-300"
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}

export function ListingSort({ filters }: { filters: Filters }) {
  const router = useRouter();

  return (
    <>
      <label htmlFor="listing-sort" className="sr-only">
        Sort listings
      </label>
      <Select
        value={filters.sort}
        onValueChange={(value) =>
          router.replace(listingsHref(filters, { sort: value as SortValue }), {
            scroll: false,
          })
        }
      >
        <SelectTrigger id="listing-sort" className="w-full sm:w-52">
          {/* Base UI renders the raw value unless told how to label it. */}
          <SelectValue placeholder="Sort">
            {(value: unknown) =>
              SORT_OPTIONS.find((option) => option.value === value)?.label ??
              "Sort"
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );
}

/** Removable chips for each active filter (docs/05 §5). */
export function ActiveFilterChips({
  filters,
  categoryName,
}: {
  filters: Filters;
  categoryName?: string;
}) {
  const router = useRouter();
  const chips = activeFilterChips(filters, categoryName);

  if (chips.length === 0) return null;

  return (
    <ul className="mt-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            onClick={() =>
              router.replace(listingsHref(filters, chip.remove), {
                scroll: false,
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-secondary py-1.5 pl-3 pr-2 text-sm text-ink-700 transition-colors hover:bg-ink-300/30 hover:text-ink"
          >
            {chip.label}
            <X className="size-3.5" aria-hidden="true" />
            <span className="sr-only">Remove filter</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Below `lg` the rail moves into a bottom sheet with a count badge. */
export function FilterSheet({
  filters,
  categories,
  locations,
}: {
  filters: Filters;
  categories: CategorySummary[];
  locations: string[];
}) {
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(filters);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={<Button variant="outline" className="lg:hidden" />}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
        {count > 0 ? (
          <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 font-mono text-xs tabular-nums text-primary-foreground">
            {count}
          </span>
        ) : null}
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="max-h-[85dvh] overflow-y-auto bg-paper"
      >
        <SheetHeader className="border-b border-line px-5 py-4">
          <SheetTitle className="font-display text-lg font-bold text-ink">
            Filters
          </SheetTitle>
          <SheetDescription className="text-sm text-ink-500">
            Results update as you change each filter.
          </SheetDescription>
        </SheetHeader>

        <div className="p-5">
          <ListingFilters
            filters={filters}
            categories={categories}
            locations={locations}
          />

          <Button className="mt-8 w-full" onClick={() => setOpen(false)}>
            Show results
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
