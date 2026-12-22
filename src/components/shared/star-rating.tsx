import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/** Five-star display, used by testimonials and seller reviews. */
export function StarRating({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <p
      role="img"
      className={cn("flex items-center gap-0.5", className)}
      aria-label={`Rated ${value} out of 5`}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={cn(
            "size-4",
            i < value ? "fill-brand-dark text-brand-dark" : "text-line",
          )}
        />
      ))}
    </p>
  );
}
