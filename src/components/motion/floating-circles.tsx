"use client";

import { useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

import { cn } from "@/lib/utils";

const ORANGE = "bg-radial-[at_30%_30%] from-[#ffc29a] to-brand";
const NAVY = "bg-radial-[at_30%_30%] from-[#6f93ab] to-[#264960]";

/** Where each circle sits, how far it drifts (px) and how long one loop takes. */
const CIRCLES = [
  { className: cn("left-[0.5%] top-[42%] size-7", ORANGE, "opacity-50"), x: 8, y: -22, duration: 9 },
  { className: cn("left-[5%] bottom-[13%] size-5", NAVY, "opacity-60"), x: -8, y: 16, duration: 7 },
  { className: cn("left-[43%] top-[16%] size-10 max-lg:hidden", ORANGE, "opacity-55"), x: 12, y: 18, duration: 10 },
  { className: cn("right-[2%] top-[16%] size-10", ORANGE, "opacity-55"), x: -16, y: 18, duration: 8 },
  { className: "-left-16 -top-20 size-48 bg-brand/10 dark:bg-ink/5", x: 12, y: 10, duration: 13 },
  { className: "-right-24 -bottom-24 size-64 bg-brand/10 dark:bg-ink/5", x: -14, y: -12, duration: 15 },
];

/** Dashed rings. They turn, which a solid circle could not show. */
const RINGS = [
  { className: "left-[46%] bottom-[5%] size-20 border-brand/40", turn: 360, duration: 38 },
  { className: "right-[9%] bottom-[10%] size-14 border-ink/25", turn: -360, duration: 30 },
];

const REST = "translate(0px, 0px)";

/** Decorative drifting and turning circles. They only move while on screen. */
export function FloatingCircles() {
  const reducedMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {CIRCLES.map(({ className, x, y, duration }) => (
        <m.span
          key={className}
          className={cn("absolute rounded-full", className)}
          initial={{ transform: REST }}
          whileInView={
            reducedMotion
              ? undefined
              : {
                  // A `transform` string runs on the compositor, off the main thread.
                  transform: [REST, `translate(${x}px, ${y}px)`, REST],
                  transition: { duration, repeat: Infinity, ease: "easeInOut" },
                }
          }
        />
      ))}
      {RINGS.map(({ className, turn, duration }) => (
        <m.span
          key={className}
          className={cn("absolute rounded-full border-2 border-dashed", className)}
          initial={{ transform: "rotate(0deg)" }}
          whileInView={
            reducedMotion
              ? undefined
              : {
                  transform: ["rotate(0deg)", `rotate(${turn}deg)`],
                  transition: { duration, repeat: Infinity, ease: "linear" },
                }
          }
        />
      ))}
    </div>
  );
}
