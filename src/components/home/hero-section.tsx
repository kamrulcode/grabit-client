import Link from "next/link";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";

import { HeroVisual } from "@/components/home/hero-visual";
import { homeContainer, orangeButton, softButton } from "@/components/home/styles";
import { FloatingCircles } from "@/components/motion/floating-circles";
import { Reveal } from "@/components/motion/reveal";
import { SellLink } from "@/components/shared/sell-link";
import {
  FacebookMark,
  InstagramMark,
  LinkedInMark,
  XMark,
} from "@/components/shared/social-icons";
import { cn } from "@/lib/utils";

const socials = [
  { label: "Grabit on Facebook", Icon: FacebookMark },
  { label: "Grabit on Instagram", Icon: InstagramMark },
  { label: "Grabit on X", Icon: XMark },
  { label: "Grabit on LinkedIn", Icon: LinkedInMark },
];

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-paper">
      <FloatingCircles />
      <div className={cn(homeContainer, "relative")}>
        <div className="mx-auto grid max-w-[71rem] grid-cols-[minmax(0,1fr)] items-center gap-10 pb-14 pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
          <div>
            <Reveal from="left" className="flex">
              <p className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-[0.625rem] font-bold uppercase tracking-wider text-ink shadow-sm dark:border dark:border-line dark:text-brand">
                <ShieldCheck className="size-3.5" aria-hidden="true" />
                Verified sellers · moderated listings
              </p>
            </Reveal>

            <Reveal from="left" delay={0.1}>
              <h1 className="mt-5 font-sans text-[clamp(2.25rem,1rem+3.6vw,3.375rem)] font-bold leading-[1.06] tracking-[-0.03em] text-ink">
                Buy and sell

                <br /> <span className="whitespace-nowrap">pre-owned</span> things
                <span className="block italic text-brand-dark dark:text-brand">
                  worth keeping
                </span>
              </h1>
            </Reveal>

            <Reveal from="left" delay={0.2}>
              <p className="mt-3 max-w-md text-sm leading-7 text-pretty text-ink-500">
                Grabit is a community marketplace for second-hand goods. Every seller is approved by
                an admin and every listing is reviewed before it goes live — so you always know who
                you are buying from.
              </p>
            </Reveal>

            <Reveal from="left" delay={0.3}>
              {/* A plain GET form: the browse page reads `?search=` from the URL. */}
              <form
                action="/listings"
                role="search"
                className="mt-5 flex max-w-md items-center gap-2 rounded-full bg-surface p-1 pl-4 shadow-md dark:border dark:border-line dark:bg-paper-200"
              >
                <label htmlFor="hero-search" className="sr-only">
                  Search for a product
                </label>
                <Search className="size-4 shrink-0 text-ink-300" aria-hidden="true" />
                <input
                  id="hero-search"
                  name="search"
                  type="search"
                  placeholder="Try “iPhone 13”, “study table”, “mountain bike”"
                  className="h-10 min-w-0 flex-1 bg-transparent text-xs text-ink placeholder:text-ink-500"
                />
                <button type="submit" className={cn(orangeButton, "h-10 px-5 text-xs")}>
                  Search
                </button>
              </form>
            </Reveal>

            <Reveal from="left" delay={0.4} className="mt-5 flex flex-wrap gap-3">
              <Link href="/listings" className={cn(orangeButton, "shadow-md")}>
                Explore products
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <SellLink className={softButton} />
            </Reveal>
          </div>

          {/* The padding keeps the artwork clear of the social links. */}
          <div className="xl:pr-6">
            <HeroVisual />
          </div>
        </div>

        {/* Placeholder links — no accounts are connected yet. */}
        <ul className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-1 rounded-full bg-ink p-1.5 text-paper xl:right-8 xl:flex dark:bg-surface dark:text-ink">
          {socials.map(({ label, Icon }) => (
            <li key={label}>
              <Link
                href="#"
                aria-label={label}
                className="grid size-7 place-items-center rounded-full transition-colors hover:text-brand"
              >
                <Icon className="size-3.5" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
