import { cn } from "@/lib/utils";

/**
 * Motif #7 (docs/04 §5): the seller trust score as five segments with the
 * average in mono, instead of generic star glyphs.
 */
export function TrustMeter({ average, count }: { average: number; count: number }) {
  if (count === 0) {
    return <p className="text-sm text-ink-500">No reviews yet</p>;
  }

  return (
    <div
      role="img"
      aria-label={`Trust score ${average.toFixed(1)} out of 5 from ${count} reviews`}
      className="flex items-center gap-2"
    >
      <span aria-hidden="true" className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-2 w-5 rounded-sm",
              segment <= Math.round(average) ? "bg-primary" : "bg-line",
            )}
          />
        ))}
      </span>
      <span aria-hidden="true" className="font-mono text-sm font-bold tabular-nums text-ink">
        {average.toFixed(1)}
      </span>
      <span aria-hidden="true" className="text-xs text-ink-500">
        ({count} {count === 1 ? "review" : "reviews"})
      </span>
    </div>
  );
}
