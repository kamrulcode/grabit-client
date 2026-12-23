import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { heroShowcase } from "@/data/showcase";
import { categoriesService } from "@/lib/api";

const trustStrip = [
  { value: "Approved", label: "every seller, by an admin" },
  { value: "Reviewed", label: "every listing, before it goes live" },
];

/** Shortcuts to real categories; the row is left out if they can't be read. */
async function CategoryShortcuts() {
  const categories = await categoriesService
    .list({ limit: 5 }, { next: { revalidate: 300 }, anonymous: true })
    .catch(() => []);
  if (categories.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-ink-500">Browse:</span>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/categories/${category.slug}`}
          className="rounded-full bg-secondary px-3.5 py-1.5 text-sm text-ink-700 transition-colors hover:bg-band hover:text-brand"
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-paper">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.025]"
      />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:pb-24 lg:pt-20">
        {/* Copy — 7 of 12 columns on desktop */}
        <div className="lg:col-span-7 lg:pr-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1.5 text-overline uppercase text-primary">
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Verified sellers · moderated listings
          </p>

          <h1 className="mt-6 font-display text-display-xl text-balance text-ink">
            Buy and sell pre-owned things{" "}
            <span className="relative inline-block">
              <span className="relative z-10">worth keeping</span>
              {/* Motif #3 — the lime swash, used exactly once per page */}
              <svg
                aria-hidden="true"
                viewBox="0 0 300 24"
                preserveAspectRatio="none"
                className="absolute inset-x-0 bottom-0.5 z-0 h-[0.38em] w-full text-brand"
              >
                <path
                  d="M2 17C64 7 126 4 298 9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-body-lg text-pretty text-ink-500">
            Grabit is a community marketplace for second-hand goods. Every seller is
            approved by an admin and every listing is reviewed before it goes live — so
            you always know who you are buying from.
          </p>

          {/* A plain GET form: the browse page reads `?search=` from the URL. */}
          <form action="/listings" role="search" className="mt-8 max-w-xl">
            <label htmlFor="hero-search" className="sr-only">
              Search for a product
            </label>
            <div className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-2 sm:flex-row sm:items-center sm:rounded-full sm:p-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-ink-300"
                  aria-hidden="true"
                />
                <Input
                  id="hero-search"
                  name="search"
                  type="search"
                  placeholder="Try “iPhone 13”, “study table”, “mountain bike”"
                  className="h-12 border-transparent bg-transparent pl-11 text-base focus-visible:border-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
                />
              </div>
              <Button type="submit" size="default" className="h-12 sm:rounded-full">
                Search
              </Button>
            </div>

            <Suspense fallback={null}>
              <CategoryShortcuts />
            </Suspense>
          </form>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/listings" className={buttonVariants({ size: "lg" })}>
              Explore products
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/register"
              className={buttonVariants({ size: "lg", variant: "brand" })}
            >
              Start selling
            </Link>
          </div>

          <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-6">
            {trustStrip.map((item) => (
              <div key={item.label}>
                <dt className="sr-only">{item.label}</dt>
                <dd>
                  <span className="block font-mono text-2xl font-bold tabular-nums text-ink">
                    {item.value}
                  </span>
                  <span className="text-sm text-ink-500">{item.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Media collage — 5 of 12 columns, bleeding past the container edge */}
        <div className="relative lg:col-span-5">
          <div
            aria-hidden="true"
            className="absolute -bottom-6 -left-6 -z-10 size-40 rounded-tr-[9999px] bg-brand/70 lg:size-52"
          />

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:-mr-8 xl:-mr-20">
            {heroShowcase.map((item, index) => (
              <figure
                key={item.id}
                className={
                  index % 2 === 0
                    ? "overflow-hidden rounded-lg border border-line bg-surface lg:translate-y-6"
                    : "overflow-hidden rounded-lg border border-line bg-surface"
                }
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-paper-200 sm:aspect-[4/3] lg:aspect-[4/5]">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(min-width: 1024px) 20vw, 45vw"
                    priority={index < 2}
                    className="object-cover"
                  />
                </div>
                <figcaption className="truncate px-3.5 py-3 text-sm font-semibold text-ink">
                  {item.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
