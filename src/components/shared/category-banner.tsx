import Image from "next/image";

import { Reveal } from "@/components/motion/reveal";
import { CategoryIcon } from "@/components/shared/category-icon";
import { categoryImageFor } from "@/data/categories";

import type { CategorySummary } from "@/types";

/** Category page header — 180px on small screens, 260px from `lg` (docs/05 §8). */
export function CategoryBanner({
  category,
  count,
}: {
  category: CategorySummary;
  /** Omitted when the API did not tell us. */
  count?: number;
}) {
  const image = categoryImageFor(category);

  return (
    <header className="relative flex min-h-[180px] items-end overflow-hidden rounded-lg border border-line bg-band p-6 text-band-foreground lg:min-h-[260px] lg:p-8">
      {image ? (
        <>
          <Image src={image} alt="" fill loading="eager" fetchPriority="high" sizes="100vw" className="object-cover" />
          <span aria-hidden="true" className="absolute inset-0 bg-black/55" />
        </>
      ) : (
        <CategoryIcon slug={category.slug} strokeWidth={1} className="absolute -right-4 -top-4 size-44 text-band-foreground/10" />
      )}

      <Reveal from="left" className={image ? "relative text-white" : "relative"}>
        <h1 className="font-display text-display-md">{category.name}</h1>
        {category.description ? <p className="mt-1 max-w-[68ch] text-sm opacity-80">{category.description}</p> : null}
        {count === undefined ? null : (
          <p className="mt-3 font-mono text-sm tabular-nums">
            {count.toLocaleString("en-BD")} {count === 1 ? "listing" : "listings"}
          </p>
        )}
      </Reveal>
    </header>
  );
}
