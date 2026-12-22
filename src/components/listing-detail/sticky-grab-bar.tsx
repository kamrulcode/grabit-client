"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/** Height of the sticky navbar, which hides anything scrolled beneath it. */
const HEADER_PX = 72;

/**
 * Motif #6: below `lg`, a bottom bar that appears once the main price has
 * scrolled out of view. The children are server-rendered.
 *
 * Positions are measured on scroll: an IntersectionObserver stays silent when
 * a jump takes the price from below the fold to above it.
 */
export function StickyGrabBar({
  watchId,
  children,
}: {
  watchId: string;
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function update() {
      const price = document.getElementById(watchId);
      if (!price) return;

      // Step aside for the footer, which the bar would otherwise cover.
      const footer = document.querySelector("footer");
      const atFooter = !!footer && footer.getBoundingClientRect().top < window.innerHeight;

      setVisible(price.getBoundingClientRect().bottom < HEADER_PX && !atFooter);
    }

    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [watchId]);

  return (
    <div
      data-grab-bar
      // `inert` keeps the hidden bar out of the tab order.
      inert={!visible}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t-[1.5px] border-ink bg-paper px-4 py-3 transition-transform duration-200 lg:hidden",
        visible ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4">{children}</div>
    </div>
  );
}
