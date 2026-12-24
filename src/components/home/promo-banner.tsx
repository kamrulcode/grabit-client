import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { homeContainer, orangeButton } from "@/components/home/styles";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/** The "ReBuyZ" headphone banner. */
export function PromoBanner() {
  return (
    <section className="overflow-hidden bg-surface py-14 lg:py-16">
      <div className={cn(homeContainer, "text-center")}>
        <Reveal className="relative mx-auto grid h-64 max-w-full place-items-center sm:h-80">
          <p
            aria-hidden="true"
            className="bg-linear-to-b from-[#a9c1f5] to-[#1565d8] bg-clip-text pb-2 text-[clamp(5rem,30vw,12rem)] font-extrabold leading-none tracking-tighter text-transparent"
          >
            GRABiT
          </p>
          <Image
            src="/images/home/headphones.png"
            alt="Blue over-ear headphones (placeholder image)"
            width={340}
            height={340}
            className="absolute left-1/2 top-1/2 size-64 -translate-x-1/2 -translate-y-1/2 sm:size-84"
          />
        </Reveal>

        <Reveal delay={0.1}>
          <h2 className="mt-4 font-sans text-[1.75rem] font-bold tracking-tight text-balance text-ink sm:text-3xl">
            Redefining Sound, Redefining Style
          </h2>
          <p className="mt-2 text-sm text-ink-500">
            Explore pre-owned headphones and audio gear from approved sellers.
          </p>
          <Link
            href="/listings?search=headphone"
            className={cn(orangeButton, "mt-5 h-10 text-xs")}
          >
            Shop Headphones
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
