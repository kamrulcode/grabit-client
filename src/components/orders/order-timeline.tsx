import { Check, X } from "lucide-react";

import { formatDate } from "@/lib/format";
import type { TimelineStep } from "@/lib/orders/timeline";
import { cn } from "@/lib/utils";

export function OrderTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => (
        <li key={step.label} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span
              className={cn(
                "grid size-6 shrink-0 place-items-center rounded-full border",
                step.closed
                  ? "border-danger bg-danger-tint text-danger"
                  : step.done
                    ? "border-success bg-success-tint text-success"
                    : "border-line bg-surface",
              )}
            >
              {step.closed ? (
                <X className="size-3.5" aria-hidden="true" />
              ) : step.done ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : null}
            </span>
            {index < steps.length - 1 ? (
              <span className={cn("w-px flex-1", step.done ? "bg-success" : "bg-line")} />
            ) : null}
          </div>

          <div className="pb-5">
            <p className={cn("text-sm font-medium", step.done ? "text-ink" : "text-ink-500")}>
              {step.label}
              <span className="sr-only">{step.done ? " (done)" : " (not yet)"}</span>
            </p>
            {step.at ? (
              <p className="text-xs text-ink-500">{formatDate(step.at)}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
