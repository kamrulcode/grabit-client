"use client";

import type { ReactNode } from "react";
import { domAnimation, LazyMotion, MotionConfig } from "motion/react";

/**
 * One motion setup for the whole app. `LazyMotion` ships only the animation,
 * exit, hover and in-view features (use `m.*`, not `motion.*`), and
 * `reducedMotion="user"` drops movement for visitors who ask for less.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
