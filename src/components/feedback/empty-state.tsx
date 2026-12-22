import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  className?: string;
}

/**
 * Shown when a request succeeded but returned nothing (docs/04 §6.7).
 *
 * The copy is always specific — "No featured listings yet", never "No data" —
 * and it offers a way forward rather than leaving a dead end.
 */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-md border border-line bg-surface px-6 py-14 text-center",
        className,
      )}
    >
      <Icon className="size-14 text-ink-300" strokeWidth={1.25} aria-hidden="true" />
      <h3 className="mt-5 font-display text-xl font-bold text-ink">{title}</h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm text-ink-500">{description}</p>
      ) : null}
      {action ? (
        <Link href={action.href} className={cn(buttonVariants(), "mt-6")}>
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
