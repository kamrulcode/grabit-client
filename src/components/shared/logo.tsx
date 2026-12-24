import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

interface LogoProps {
  /** Hide the wordmark and show the mark only (used on very small screens). */
  markOnly?: boolean;
  tone?: "default" | "inverted";
  className?: string;
}

/**
 * The Grab it mark and wordmark. The mark has a navy version for light
 * backgrounds and a cream one for dark; `inverted` is for the dark bands,
 * which stay dark in both themes.
 */
export function Logo({ markOnly = false, tone = "default", className }: LogoProps) {
  const inverted = tone === "inverted";

  return (
    <Link
      href="/"
      aria-label="Grabit home"
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-brand",
        className,
      )}
    >
      {/* Both are in the page and CSS picks one, so the theme cannot mismatch. */}
      {!inverted && <Mark src="/logo/mark-light.png" className="dark:hidden" />}
      <Mark src="/logo/mark-dark.png" className={inverted ? undefined : "hidden dark:block"} />

      <span
        className={cn(
          "whitespace-nowrap font-sans text-xl font-extrabold tracking-tight",
          markOnly && "sr-only",
          inverted ? "text-band-foreground" : "text-ink",
        )}
      >
        Grab <span className="text-brand">it</span>
      </span>
    </Link>
  );
}

function Mark({ src, className }: { src: string; className?: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={36}
      height={36}
      loading="eager"
      className={cn("size-9 shrink-0", className)}
    />
  );
}
