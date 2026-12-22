import { CategoryGridSkeleton } from "@/components/feedback/skeletons";
import { PageHero } from "@/components/shared/page-hero";

export default function CategoriesLoading() {
  return (
    <>
      <PageHero
        eyebrow="Browse by category"
        title="All categories"
        description="Loading categories…"
      />
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-2 sm:px-6 lg:px-8">
        <CategoryGridSkeleton count={8} />
      </div>
    </>
  );
}
