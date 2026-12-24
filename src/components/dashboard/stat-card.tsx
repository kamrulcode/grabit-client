import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { hoverLift } from "@/components/motion/styles";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  index,
}: {
  label: string;
  /** Null when the figure could not be loaded — never shown as zero. */
  value: string | null;
  hint: string;
  icon: LucideIcon;
  /** Makes the whole card a link to the detail. */
  href?: string;
  /** Position in its row, to stagger the entrance. */
  index?: number;
}) {
  return (
    <Reveal
      index={index}
      className={cn(
        "relative rounded-md border border-line bg-surface p-4 has-[a:hover]:border-primary sm:p-5",
        href && hoverLift,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <dt className="text-sm font-medium text-ink-500">
          {href ? (
            <Link href={href} className="after:absolute after:inset-0">
              {label}
            </Link>
          ) : (
            label
          )}
        </dt>
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-primary-tint text-primary">
          <Icon className="size-4" aria-hidden="true" />
        </span>
      </div>
      <dd className="mt-2 break-words font-display text-2xl font-bold text-ink sm:text-3xl">
        {value ?? (
          <>
            <span aria-hidden="true">—</span>
            <span className="sr-only">Not available</span>
          </>
        )}
      </dd>
      <dd className="mt-1 text-xs text-ink-500">{hint}</dd>
    </Reveal>
  );
}
