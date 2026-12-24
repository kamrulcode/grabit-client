"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, User } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

import { homeContainer } from "@/components/home/styles";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

import type { TestimonialSlide } from "@/data/home";

/** Size and fade by distance from the centred portrait. */
const PORTRAIT = [
  "size-24 sm:size-32 opacity-100 ring-2 ring-surface dark:ring-ink",
  "size-14 sm:size-[4.5rem] opacity-70",
  "hidden sm:grid size-14 opacity-40",
];

/** `1` slides leftwards (next), `-1` rightwards (previous). */
const SLIDE = {
  enter: (direction: number) => ({ x: `${direction * 100}%`, opacity: 0 }),
  centre: { x: "0%", opacity: 1 },
  exit: (direction: number) => ({ x: `${direction * -100}%`, opacity: 0 }),
};

/** Every slide sits in the same grid cell, so they overlap while sliding. */
const CELL = "col-start-1 row-start-1 min-w-0 px-1";

function Review({ slide, sample }: { slide: TestimonialSlide; sample: boolean }) {
  return (
    <>
      <blockquote className="text-lg font-bold leading-relaxed text-balance wrap-break-word text-ink sm:text-xl">
        {slide.quote}
      </blockquote>
      <figcaption className="mt-3">
        <span className="block text-sm font-bold text-ink">{slide.name}</span>
        <span className="block text-xs text-ink-500">{slide.detail}</span>
        {sample ? (
          <span className="mt-2 inline-block rounded-full border border-line px-3 py-0.5 text-[0.6875rem] text-ink-500">
            Sample testimonial — not a real review
          </span>
        ) : null}
      </figcaption>
    </>
  );
}

export function TestimonialCarousel({
  slides,
  sample,
}: {
  slides: TestimonialSlide[];
  sample: boolean;
}) {
  const [[index, direction], setSlide] = useState([0, 1]);
  const reducedMotion = useReducedMotion();
  const count = slides.length;
  const active = slides[index % count];
  const reach = Math.min(2, Math.floor((count - 1) / 2));
  const offsets = Array.from({ length: reach * 2 + 1 }, (_, i) => i - reach);
  const show = (next: number, towards: number) =>
    setSlide([(next + count) % count, towards]);

  return (
    <section aria-label="Testimonials" className="bg-surface pb-16 pt-8">
      <Reveal className={cn(homeContainer, "text-center")}>
        {/* A fixed height: the portraits resize without moving the page. */}
        <div className="flex h-24 items-center justify-center gap-3 sm:h-32 sm:gap-5">
          {offsets.map((offset) => {
            const position = (index + offset + count) % count;
            const slide = slides[position];
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => {
                  if (offset) show(position, Math.sign(offset));
                }}
                aria-label={`Show ${slide.name}'s review`}
                aria-current={offset === 0 || undefined}
                className={cn(
                  "relative grid shrink-0 place-items-center overflow-hidden rounded-full bg-strip text-ink transition-all",
                  PORTRAIT[Math.abs(offset)],
                )}
              >
                {slide.image ? (
                  <Image src={slide.image} alt="" fill sizes="128px" className="object-cover" />
                ) : (
                  <User className="size-1/2" strokeWidth={1.25} aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mx-auto mt-3 max-w-2xl">
          <span aria-hidden="true" className="block h-9 font-serif text-6xl leading-none text-ink dark:text-brand">
            “
          </span>
          {/* Horizontal movement only, clipped at the column's own edges. */}
          <div aria-live="polite" className="grid grid-cols-1 overflow-hidden">
            {/* Unseen copies hold the height of the longest review. */}
            {slides.map((slide) => (
              <div key={slide.id} aria-hidden="true" className={cn(CELL, "invisible")}>
                <Review slide={slide} sample={sample} />
              </div>
            ))}
            <AnimatePresence initial={false} custom={direction}>
              <m.figure
                key={active.id}
                custom={direction}
                variants={SLIDE}
                initial="enter"
                animate="centre"
                exit="exit"
                transition={{
                  duration: reducedMotion ? 0 : 0.45,
                  ease: [0.32, 0.72, 0, 1],
                }}
                className={CELL}
              >
                <Review slide={active} sample={sample} />
              </m.figure>
            </AnimatePresence>
          </div>
        </div>

        {count > 1 ? (
          <div className="mt-3 flex justify-center gap-2">
            {[
              { label: "Previous review", step: -1, Icon: ChevronLeft },
              { label: "Next review", step: 1, Icon: ChevronRight },
            ].map(({ label, step, Icon }) => (
              <button
                key={label}
                type="button"
                aria-label={label}
                onClick={() => show(index + step, step)}
                className="grid size-9 place-items-center rounded-full border border-line bg-paper text-ink transition-colors hover:bg-paper-200"
              >
                <Icon className="size-4" aria-hidden="true" />
              </button>
            ))}
          </div>
        ) : null}
      </Reveal>
    </section>
  );
}
