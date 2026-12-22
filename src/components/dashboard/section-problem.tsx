import type { LucideIcon } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import type { Section } from "@/lib/dashboard/load";

/** What a section shows when its request did not return data. */
export function SectionProblem({
  status,
  icon,
  what,
}: {
  status: Exclude<Section<unknown>["status"], "ok">;
  icon: LucideIcon;
  /** Plural noun, e.g. "orders". */
  what: string;
}) {
  return status === "unavailable" ? (
    <EmptyState
      icon={icon}
      title={`Your ${what} aren't available yet`}
      description={`The Grabit server doesn't provide ${what} yet. They will appear here once it does.`}
    />
  ) : (
    <ErrorState
      description={`We couldn't load your ${what}. Please try again.`}
    />
  );
}
