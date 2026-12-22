import { LayoutGrid } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { CategoryGridSkeleton } from "@/components/feedback/skeletons";
import { CategoryGrid } from "@/components/shared/category-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { categoriesService } from "@/lib/api";

import type { CategorySummary } from "@/types";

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
      <CategoryGrid categories={categories} className="mt-10" />
    </SectionShell>
  );
}
