import Image from "next/image";
import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { CategoryGridSkeleton } from "@/components/feedback/skeletons";
import { SectionIntro } from "@/components/home/section-intro";
import { Reveal } from "@/components/motion/reveal";
import { homeContainer, navyButton } from "@/components/home/styles";
import { CategoryIcon } from "@/components/shared/category-icon";
import { categoryImageFor } from "@/data/categories";
import { categoriesService } from "@/lib/api";
import { cn } from "@/lib/utils";

import type { CategorySummary } from "@/types";

const numberFormatter = new Intl.NumberFormat("en-BD");

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <section id="categories" className="scroll-mt-16 bg-surface py-14">
      <div className={homeContainer}>
        <SectionIntro
          centered
          eyebrow="Browse by category"
          title="Popular categories"
          description="Every way into the marketplace. Counts show approved listings currently live."
        />
        <div className="mx-auto max-w-5xl">{children}</div>
        <p className="mt-6 text-center">
          <Link href="/categories" className={cn(navyButton, "h-10 text-xs")}>
            All categories
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </p>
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
      <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {categories.map((category, index) => {
          const image = categoryImageFor(category);
          return (
            <Reveal as="li" key={category.id} index={index}>
              <Link
                href={`/categories/${category.slug}`}
                className="group flex h-full flex-col rounded-md bg-paper p-2 pb-4 text-center transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <span className="relative block">
                  <span className="relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[0.5rem] bg-paper-200 text-ink dark:bg-surface">
                    {image ? (
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 16rem, 50vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
                      />
                    ) : (
                      <CategoryIcon slug={category.slug} className="size-10" strokeWidth={1.5} />
                    )}
                  </span>
                  <span className="absolute -bottom-4 left-1/2 grid size-9 -translate-x-1/2 place-items-center rounded-full border-2 border-paper bg-brand text-on-brand">
                    <CategoryIcon slug={category.slug} className="size-4" />
                  </span>
                </span>
                <h3 className="mt-6 px-2 font-sans text-xs font-bold text-ink">{category.name}</h3>
                <span className="mt-1 line-clamp-2 px-2 text-[0.6875rem] leading-relaxed text-ink-500">
                  {category.description}
                </span>
                <span className="mt-auto pt-2 text-[0.6875rem] tabular-nums text-ink-500">
                  {numberFormatter.format(category.listingCount)}{" "}
                  {category.listingCount === 1 ? "listing" : "listings"}
                </span>
              </Link>
            </Reveal>
          );
        })}
      </ul>
    </SectionShell>
  );
}
