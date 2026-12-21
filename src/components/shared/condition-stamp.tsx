import { cn } from "@/lib/utils";

import type { ListingCondition } from "@/types";

const LABELS: Record<ListingCondition, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

interface ConditionStampProps {
  condition: ListingCondition;
  className?: string;
}

/**
 * Condition rendered as a rubber stamp — clay outline, no fill, slight rotation.
 * Spec: docs/04-ui-ux-design.md, motif #4.
 */
export function ConditionStamp({ condition, className }: ConditionStampProps) {
  return (
    <span
      className={cn(
        "inline-block -rotate-3 rounded-sm border-[1.5px] border-clay-700 bg-surface/85 px-2 py-0.5 text-overline uppercase text-clay-700 backdrop-blur-sm",
        className,
      )}
    >
      <span className="sr-only">Condition: </span>
      {LABELS[condition]}
    </span>
  );
}
