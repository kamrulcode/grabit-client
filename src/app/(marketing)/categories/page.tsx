import type { Metadata } from "next";
import { connection } from "next/server";
import { LayoutGrid } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { CategoryGrid } from "@/components/shared/category-card";
import { CtaPanel } from "@/components/shared/cta-panel";
import { PageHero } from "@/components/shared/page-hero";
import { categoriesService } from "@/lib/api";

import type { CategorySummary } from "@/types";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse pre-owned goods on Grabit by category.",
};

/** All active categories — docs/05 §7. */
export default async function CategoriesPage() {
  // Rendered per request so an outage is never baked into a cached page; the
  // successful response itself is still cached for an hour.
  await connection();

  let categories: CategorySummary[] | null = null;
  try {
    categories = await categoriesService.list(
      { limit: 48 },
      { next: { revalidate: 3600 }, anonymous: true },
    );
  } catch {
    categories = null;
  }

  return (
    <>
      <PageHero
        eyebrow="Browse by category"
        title="All categories"
        description="Pick a category to see its approved listings. Counts show what is live right now."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {categories === null ? (
          <ErrorState
            title="We couldn't load categories"
            description="The marketplace is not responding right now. Please try again in a moment."
            showHomeLink
          />
        ) : categories.length === 0 ? (
          <EmptyState
            icon={LayoutGrid}
            title="Categories are being set up"
            description="Browse everything on Grabit while the catalogue is organised."
            action={{ label: "Browse all listings", href: "/listings" }}
          />
        ) : (
          <CategoryGrid categories={categories} showImage />
        )}
      </div>

      <CtaPanel />
    </>
  );
}
