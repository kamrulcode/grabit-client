import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ErrorState } from "@/components/feedback/error-state";
import { ListingBrowser } from "@/components/listings/listing-browser";
import { CategoryBanner } from "@/components/shared/category-banner";
import { CategoryGrid } from "@/components/shared/category-card";
import { ApiError, categoriesService, listingsService } from "@/lib/api";
import { parseListingFilters, type RawSearchParams } from "@/lib/listing-filters";
import { isSafePathSegment } from "@/lib/path";

import type { CategorySummary } from "@/types";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<RawSearchParams>;
};

type Lookup =
  | { status: "ok"; category: CategorySummary }
  | { status: "missing" }
  | { status: "error" };

const lookupCategory = cache(async (slug: string): Promise<Lookup> => {
  if (!isSafePathSegment(slug)) return { status: "missing" };

  try {
    const category = await categoriesService.get(slug, {
      next: { revalidate: 300 },
      anonymous: true,
    });
    return category.isActive === false
      ? { status: "missing" }
      : { status: "ok", category };
  } catch (error) {
    if (error instanceof ApiError && (error.isNotFound || error.status === 400)) {
      return { status: "missing" };
    }
    return { status: "error" };
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const result = await lookupCategory((await params).slug);
  if (result.status === "missing") return { title: "Category not found" };
  if (result.status === "error") return { title: "Category" };

  return {
    title: result.category.name,
    description: result.category.description || undefined,
  };
}

/** Browse, pre-scoped to one category — docs/05 §8. */
export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const result = await lookupCategory(slug);

  if (result.status === "missing") notFound();

  if (result.status === "error") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <ErrorState
          title="We couldn't load this category"
          description="The marketplace is not responding right now. Please try again in a moment."
          showHomeLink
        />
      </div>
    );
  }

  const { category } = result;
  const filters = parseListingFilters(await searchParams, {
    basePath: `/categories/${category.slug}`,
    categoryId: category.id,
  });

  // One list call gives both this category's live count and its neighbours.
  const [all, locations] = await Promise.all([
    categoriesService
      .list({ limit: 48 }, { next: { revalidate: 300 }, anonymous: true })
      .catch(() => [] as CategorySummary[]),
    listingsService
      .locations({ next: { revalidate: 600 }, anonymous: true })
      .catch(() => [] as string[]),
  ]);

  const count = all.find((c) => c.id === category.id)?.listingCount;
  const others = all.filter((c) => c.id !== category.id).slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <nav aria-label="Breadcrumb" className="mb-4">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-ink-500">
          <li><Link href="/" className="hover:text-ink">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/categories" className="hover:text-ink">Categories</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">{category.name}</li>
        </ol>
      </nav>

      <CategoryBanner category={category} count={count} />

      <ListingBrowser
        filters={filters}
        categories={all}
        locations={locations}
        emptyCopy={{
          title: `No listings in ${category.name} yet`,
          description: "Nothing has been approved in this category so far.",
          action: { label: "Browse all listings", href: "/listings" },
        }}
      />

      {others.length > 0 ? (
        <section aria-labelledby="others-heading" className="mt-16 border-t border-line pt-10">
          <h2 id="others-heading" className="font-display text-2xl font-bold text-ink">
            Explore other categories
          </h2>
          <CategoryGrid categories={others} className="mt-6" />
        </section>
      ) : null}
    </div>
  );
}
