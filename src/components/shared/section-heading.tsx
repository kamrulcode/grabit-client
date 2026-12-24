import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  /** Small uppercase eyebrow above the title. */
  eyebrow?: string;
  title: string;
  description?: string;
  /** Optional "view all" style link rendered to the right on desktop. */
  action?: {
    label: string;
    href: string;
  };
  /** Centre the block instead of left-aligning it. */
  align?: "left" | "center";
  /** Render light-on-dark, for use inside ink-coloured bands. */
  tone?: "default" | "inverted";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  tone = "default",
  className,
}: SectionHeadingProps) {
  const inverted = tone === "inverted";

  return (
    <Reveal
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        align === "center" && "sm:flex-col sm:items-center",
        className,
      )}
    >
      <div
        className={cn(
          "max-w-2xl",
          align === "center" && "mx-auto text-center",
        )}
      >
        {eyebrow ? (
          <p
            className={cn(
              "mb-3 text-overline uppercase",
              inverted ? "text-brand" : "text-primary",
            )}
          >
            {eyebrow}
          </p>
        ) : null}

        <h2
          className={cn(
            "font-display text-display-md text-balance",
            inverted ? "text-paper" : "text-ink",
          )}
        >
          {title}
        </h2>

        {description ? (
          <p
            className={cn(
              "mt-3 text-body-lg text-pretty",
              inverted ? "text-paper-200/80" : "text-ink-500",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>

      {action ? (
        <Link
          href={action.href}
          className={cn(
            "group inline-flex shrink-0 items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline",
            inverted ? "text-brand" : "text-primary",
          )}
        >
          {action.label}
          <ArrowRight
            className="size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </Reveal>
  );
}
