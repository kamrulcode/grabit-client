import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const sellingPoints = [
  "List an item in a few minutes, with up to eight photos",
  "Reach buyers across Dhaka, Chittagong, Sylhet and beyond",
  "Track orders, shipments and sales from one dashboard",
];

export function PromotionalSection() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-band py-16 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grain opacity-[0.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-brand/10"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <div>
          <p className="text-overline uppercase text-brand">Become a seller</p>

          <h2 className="mt-3 font-display text-display-md text-balance text-band-foreground">
            That unused phone in your drawer is someone&apos;s next upgrade
          </h2>

          <p className="mt-4 max-w-lg text-body-lg text-pretty text-band-foreground/70">
            Turn things you no longer need into cash. Apply once, get approved by an
            admin, and start listing — buyers can see straight away that you are verified.
          </p>

          <ul className="mt-8 flex flex-col gap-3">
            {sellingPoints.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
                <span className="text-sm text-band-foreground/80">{point}</span>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register"
              className={buttonVariants({ size: "lg", variant: "brand" })}
            >
              Start selling
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/become-seller"
              className={cn(
                buttonVariants({ size: "lg", variant: "ghost" }),
                "text-band-foreground hover:bg-band-foreground/10 hover:text-band-foreground",
              )}
            >
              Read the seller guide
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-lg border-[1.5px] border-band-foreground/20">
            <div className="relative aspect-[4/3]">
              <Image
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80"
                alt="Shopkeeper arranging goods on a shelf"
                fill
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>

          {/* Overlapping card — the one piece of overlap on the page */}
          <div className="absolute -bottom-6 left-4 max-w-[15rem] rounded-md border-[1.5px] border-on-brand bg-brand px-5 py-4 sm:left-8">
            <span className="block font-mono text-2xl font-bold tabular-nums text-on-brand">
              3 steps
            </span>
            <span className="text-xs font-medium text-on-brand/75">
              from applying to your first approved listing
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
