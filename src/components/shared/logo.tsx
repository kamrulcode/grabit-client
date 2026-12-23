import Link from "next/link";

import { cn } from "@/lib/utils";

interface LogoProps {
  /** Hide the wordmark and show the mark only (used on very small screens). */
  markOnly?: boolean;
  tone?: "default" | "inverted";
  className?: string;
}

/**
 * Temporary text-based wordmark. The mark is two ink brackets enclosing a
 * lime dot — "a hand grabbing an item" — drawn in CSS so no asset is needed.
 * Replace with a real logo file when one exists.
 */
export function Logo({ markOnly = false, tone = "default", className }: LogoProps) {
  const inverted = tone === "inverted";

  return (
    <Link
      href="/"
      aria-label="Grabit home"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-7 shrink-0 place-items-center border-y-0 border-x-2 text-[0]",
          inverted ? "border-band-foreground" : "border-ink",
        )}
      >
        <span className="block size-2 rounded-full bg-brand" />
      </span>

      <span
        className={cn(
          "font-display text-xl font-extrabold tracking-tight",
          markOnly && "sr-only",
          inverted ? "text-band-foreground" : "text-ink",
        )}
      >
        Grabit
        <span
          className={cn(
            "font-sans text-base font-medium",
            inverted ? "text-band-foreground/60" : "text-ink-500",
          )}
        >
          .com
        </span>
      </span>
    </Link>
  );
}
