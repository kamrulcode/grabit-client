import Link from "next/link";

import { SectionHeading } from "@/components/shared/section-heading";
import { categories } from "@/data/categories";

const numberFormatter = new Intl.NumberFormat("en-BD");

export function CategorySection() {
  return (
    <section id="categories" className="border-b border-line bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Browse by category"
          title="Popular categories"
          description="Eight ways into the marketplace. Counts show approved listings currently live."
          action={{ label: "All categories", href: "/categories" }}
        />

        <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {categories.map(({ id, name, slug, description, listingCount, icon: Icon }) => (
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
          ))}
        </ul>
      </div>
    </section>
  );
}
