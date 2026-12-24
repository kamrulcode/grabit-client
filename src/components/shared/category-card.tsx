import Image from "next/image";
import Link from "next/link";

import { Reveal } from "@/components/motion/reveal";
import { CategoryIcon } from "@/components/shared/category-icon";
import { categoryImageFor } from "@/data/categories";
import { cn } from "@/lib/utils";

import type { CategorySummary } from "@/types";

const numberFormatter = new Intl.NumberFormat("en-BD");

/**
 * One category. The homepage uses the icon-led form; `/categories` turns on
 * `showImage` for the square-image cards of docs/05 §7.
 */
export function CategoryCard({
  category,
  showImage = false,
}: {
  category: CategorySummary;
  showImage?: boolean;
}) {
  const { name, slug, description, listingCount } = category;
  const image = categoryImageFor(category);
  return (
    <Link
      href={`/categories/${slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-md border border-line bg-surface transition-[translate,border-color,box-shadow] duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-md"
    >
      {showImage ? (
        <span className="relative grid aspect-square place-items-center overflow-hidden bg-paper-200 text-primary">
          {image ? (
            <Image
              src={image}
              alt=""
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
            />
          ) : (
            <CategoryIcon slug={slug} className="size-12" strokeWidth={1.5} />
          )}
        </span>
      ) : null}

      <span className="flex flex-1 flex-col p-5 sm:p-6">
        {showImage ? null : (
          <span className="mb-4 grid size-11 place-items-center rounded-full bg-primary-tint text-primary transition-colors group-hover:bg-band group-hover:text-brand">
            <CategoryIcon slug={slug} className="size-5" />
          </span>
        )}
        <h3 className="line-clamp-1 font-display text-lg font-bold text-ink">{name}</h3>
        <span className="mt-1 line-clamp-2 min-h-10 text-sm text-ink-500">{description}</span>
        <span className="mt-auto pt-4 font-mono text-xs tabular-nums text-ink-500">
          {numberFormatter.format(listingCount)} listings
        </span>
      </span>
    </Link>
  );
}

export function CategoryGrid({
  categories,
  showImage,
  className,
}: {
  categories: CategorySummary[];
  showImage?: boolean;
  className?: string;
}) {
  return (
    <ul className={cn("grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6", className)}>
      {categories.map((category, index) => (
        <Reveal as="li" key={category.id} index={index}>
          <CategoryCard category={category} showImage={showImage} />
        </Reveal>
      ))}
    </ul>
  );
}
