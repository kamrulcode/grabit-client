import Link from "next/link";
import { LayoutGrid } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { CategoryGridSkeleton } from "@/components/feedback/skeletons";
import { SectionHeading } from "@/components/shared/section-heading";
import { categoriesService } from "@/lib/api";
import { categoryIconFor } from "@/data/categories";

import type { CategorySummary } from "@/types";

const numberFormatter = new Intl.NumberFormat("en-BD");

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <section id="categories" className="border-b border-line bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Browse by category"
          title="Popular categories"
          description="Every way into the marketplace. Counts show approved listings currently live."
          action={{ label: "All categories", href: "/categories" }}
        />
        {children}
      </div>
    </section>
  );
}

/** Streamed while the category request is in flight. */
export function CategorySectionFallback() {
  return (
    <SectionShell>
      <CategoryGridSkeleton count={8} />
    </SectionShell>
  );
}

function CategoryGrid({ categories }: { categories: CategorySummary[] }) {
  return (
    <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {categories.map(({ id, name, slug, description, listingCount }) => {
        const Icon = categoryIconFor(slug);

        return (
          <li key={id}>
            <Link
              href={`/categories/${slug}`}
              className="group flex h-full flex-col rounded-md border border-line bg-surface p-5 transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-primary hover:shadow-md sm:p-6"
            >
              <span className="grid size-11 place-items-center rounded-full bg-primary-tint text-primary transition-colors group-hover:bg-band group-hover:text-brand">
                <Icon className="size-5" aria-hidden="true" />
              </span>

              <h3 className="mt-4 font-display text-lg font-bold text-ink">{name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-ink-500">{description}</p>

              <span className="mt-auto pt-4 font-mono text-xs tabular-nums text-ink-500">
                {numberFormatter.format(listingCount)} listings
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Popular categories, from `GET /categories?isActive=true&withCounts=true`.
 *
 * A failure here renders an inline error and leaves the rest of the homepage
 * intact — docs/05 §7 requires that a failed sub-section never blanks the page.
 */
export async function CategorySection() {
  let categories: CategorySummary[];

  try {
    categories = await categoriesService.list(
      { limit: 8 },
      { next: { revalidate: 300 }, anonymous: true },
    );
  } catch {
    return (
      <SectionShell>
        <ErrorState
          className="mt-10"
          title="We couldn't load categories"
          description="The marketplace catalogue is not responding right now."
        />
      </SectionShell>
    );
  }

  if (categories.length === 0) {
    return (
      <SectionShell>
        <EmptyState
          className="mt-10"
          icon={LayoutGrid}
          title="Categories are being set up"
          description="Browse everything on Grabit while the catalogue is organised."
          action={{ label: "Browse all listings", href: "/listings" }}
        />
      </SectionShell>
    );
  }

  return (
    <SectionShell>
      <CategoryGrid categories={categories} />
    </SectionShell>
  );
}
