"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  CONDITIONS,
  CONDITION_LABELS,
  listingsHref,
  type FilterPatch,
  type ListingFilters as Filters,
} from "@/lib/listing-filters";
import { cn } from "@/lib/utils";

import type { CategorySummary, ListingCondition } from "@/types";

const numberFormatter = new Intl.NumberFormat("en-BD");

/**
 * The filter rail.
 *
 * Every control does exactly one thing: rewrite the URL. The page is a
 * Server Component, so a new URL means a new request to `GET /listings`
 * with new query parameters — the browser never holds an unfiltered
 * dataset to narrow down (Challenge 2).
 *
 * `router.replace` keeps the back button meaning "the page before Browse",
 * not twenty filter permutations, and `useTransition` keeps the rail
 * interactive while the server re-renders (docs/05 §5: the rail is never
 * disabled during loading).
 */
export function ListingFilters({
  filters,
  categories,
  locations,
  onApplied,
  className,
}: {
  filters: Filters;
  categories: CategorySummary[];
  locations: string[];
  /** Called after a change commits — used to close the mobile sheet. */
  onApplied?: () => void;
  className?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function apply(patch: FilterPatch) {
    startTransition(() => {
      router.replace(listingsHref(filters, patch), { scroll: false });
      onApplied?.();
    });
  }

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      {/* On a category page the category is the page, not a filter. */}
      {filters.scope ? null : (
        <CategoryFilter
          categories={categories}
          selected={filters.category}
          onChange={(category) => apply({ category })}
        />
      )}

      <PriceFilter
        key={`price-${filters.minPrice}-${filters.maxPrice}`}
        min={filters.minPrice}
        max={filters.maxPrice}
        onChange={(minPrice, maxPrice) => apply({ minPrice, maxPrice })}
      />

      <ConditionFilter
        selected={filters.condition}
        onChange={(condition) => apply({ condition })}
      />

      <LocationFilter
        key={`location-${filters.location}`}
        value={filters.location}
        locations={locations}
        onChange={(location) => apply({ location })}
      />

      {isPending ? (
        <p className="flex items-center gap-2 text-xs text-ink-500" role="status">
          <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          Updating results…
        </p>
      ) : null}
    </div>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-overline uppercase text-ink">{title}</legend>
      {children}
    </fieldset>
  );
}

/**
 * Single-select: `GET /listings` takes one `category` ObjectId (docs/08
 * §6.1), so the control is a radio group rather than checkboxes.
 */
function CategoryFilter({
  categories,
  selected,
  onChange,
}: {
  categories: CategorySummary[];
  selected: string;
  onChange: (value: string) => void;
}) {
  if (categories.length === 0) return null;

  return (
    <FilterGroup title="Category">
      <ul className="flex flex-col gap-1">
        <li>
          <button
            type="button"
            onClick={() => onChange("")}
            aria-pressed={selected === ""}
            className={cn(
              "flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-colors",
              selected === ""
                ? "bg-primary-tint font-semibold text-primary"
                : "text-ink-700 hover:bg-secondary",
            )}
          >
            All categories
          </button>
        </li>

        {categories.map((category) => {
          const isSelected = selected === category.id;
          return (
            <li key={category.id}>
              <button
                type="button"
                onClick={() => onChange(isSelected ? "" : category.id)}
                aria-pressed={isSelected}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors",
                  isSelected
                    ? "bg-primary-tint font-semibold text-primary"
                    : "text-ink-700 hover:bg-secondary",
                )}
              >
                <span className="truncate">{category.name}</span>
                <span className="shrink-0 font-mono text-xs tabular-nums text-ink-500">
                  {numberFormatter.format(category.listingCount)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </FilterGroup>
  );
}

/** Committed on submit or blur, not per keystroke — a half-typed 5 is not 50,000. */
function PriceFilter({
  min,
  max,
  onChange,
}: {
  min: number | null;
  max: number | null;
  onChange: (min: number | null, max: number | null) => void;
}) {
  // Seeded from the URL once; the parent remounts this with a key when the
  // URL price changes, which is React's recommended alternative to syncing
  // state from props inside an effect.
  const [minValue, setMinValue] = useState(min === null ? "" : String(min));
  const [maxValue, setMaxValue] = useState(max === null ? "" : String(max));

  const toNumber = (value: string) => {
    const digits = value.replace(/[^\d]/g, "");
    return digits ? Number.parseInt(digits, 10) : null;
  };

  function commit() {
    onChange(toNumber(minValue), toNumber(maxValue));
  }

  return (
    <FilterGroup title="Price range (৳)">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          commit();
        }}
        className="flex items-end gap-2"
      >
        <div className="flex-1">
          <Label htmlFor="filter-min-price" className="mb-1 text-xs text-ink-500">
            Min
          </Label>
          <Input
            id="filter-min-price"
            inputMode="numeric"
            placeholder="0"
            value={minValue}
            onChange={(e) => setMinValue(e.target.value)}
            onBlur={commit}
            className="h-10 font-mono tabular-nums"
          />
        </div>
        <div className="flex-1">
          <Label htmlFor="filter-max-price" className="mb-1 text-xs text-ink-500">
            Max
          </Label>
          <Input
            id="filter-max-price"
            inputMode="numeric"
            placeholder="Any"
            value={maxValue}
            onChange={(e) => setMaxValue(e.target.value)}
            onBlur={commit}
            className="h-10 font-mono tabular-nums"
          />
        </div>
        {/* Lets Enter submit without adding a second visible control. */}
        <button type="submit" className="sr-only">
          Apply price range
        </button>
      </form>
    </FilterGroup>
  );
}

function ConditionFilter({
  selected,
  onChange,
}: {
  selected: ListingCondition[];
  onChange: (value: ListingCondition[]) => void;
}) {
  return (
    <FilterGroup title="Condition">
      <ul className="flex flex-col gap-2.5">
        {CONDITIONS.map((condition) => {
          const isChecked = selected.includes(condition);
          return (
            <li key={condition} className="flex items-center gap-2.5">
              <Checkbox
                id={`condition-${condition}`}
                checked={isChecked}
                onCheckedChange={(checked) =>
                  onChange(
                    checked === true
                      ? [...selected, condition]
                      : selected.filter((c) => c !== condition),
                  )
                }
              />
              <Label
                htmlFor={`condition-${condition}`}
                className="cursor-pointer text-sm font-normal text-ink-700"
              >
                {CONDITION_LABELS[condition]}
              </Label>
            </li>
          );
        })}
      </ul>
    </FilterGroup>
  );
}

/**
 * A text input with a native datalist rather than a combobox: it still
 * suggests the locations the API reports, works without JavaScript, and
 * accepts anything the server can match with a case-insensitive regex.
 */
function LocationFilter({
  value,
  locations,
  onChange,
}: {
  value: string;
  locations: string[];
  onChange: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);

  return (
    <FilterGroup title="Location">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onChange(draft.trim());
        }}
      >
        <Label htmlFor="filter-location" className="sr-only">
          Location
        </Label>
        <Input
          id="filter-location"
          list="grabit-locations"
          placeholder="Any location"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => onChange(draft.trim())}
          className="h-10"
        />
        {locations.length > 0 ? (
          <datalist id="grabit-locations">
            {locations.map((location) => (
              <option key={location} value={location} />
            ))}
          </datalist>
        ) : null}
        <button type="submit" className="sr-only">
          Apply location
        </button>
      </form>
    </FilterGroup>
  );
}

/** Clears every filter but keeps the chosen sort. */
export function ClearFiltersButton({
  filters,
  className,
}: {
  filters: Filters;
  className?: string;
}) {
  const router = useRouter();

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      className={className}
      onClick={() =>
        router.replace(
          listingsHref(filters, {
            search: "",
            category: "",
            minPrice: null,
            maxPrice: null,
            condition: [],
            location: "",
            sellerId: "",
          }),
          { scroll: false },
        )
      }
    >
      Clear all
    </Button>
  );
}
