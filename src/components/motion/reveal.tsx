"use client";

import type { ComponentProps } from "react";
import * as m from "motion/react-m";

export const EASE = [0.22, 1, 0.36, 1] as const;

const HIDDEN = {
  up: { opacity: 0, y: 24 },
  left: { opacity: 0, x: -36 },
  right: { opacity: 0, x: 36 },
  fade: { opacity: 0 },
};

type RevealProps = ComponentProps<typeof m.div> & {
  as?: "div" | "li" | "header" | "section";
  /** Where it comes from. `right` needs a parent that clips its overflow. */
  from?: keyof typeof HIDDEN;
  /** Seconds. */
  delay?: number;
  /** Position in a grid, to stagger the items of one row. */
  index?: number;
};

/**
 * Fades its content in the first time it is scrolled into view. Each item
 * watches itself, so items added later (filtering, pagination) still appear.
 *
 * `data-reveal` lets globals.css show everything at once without JavaScript,
 * in print, and for reduced motion.
 */
export function Reveal({
  as = "div",
  from = "up",
  delay = 0,
  index = 0,
  ...props
}: RevealProps) {
  const Tag = m[as] as typeof m.div;

  return (
    <Tag
      data-reveal=""
      initial={HIDDEN[from]}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.6, ease: EASE, delay: delay + (index % 4) * 0.08 }}
      {...props}
    />
  );
}
