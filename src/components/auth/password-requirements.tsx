"use client";

import { Check, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { passwordRuleState, passwordStrength } from "@/lib/validation";

interface PasswordRequirementsProps {
  value: string;
  className?: string;
}

const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong", "Excellent"];

/**
 * Live password checklist. Updates on every keystroke, and announces changes
 * politely rather than assertively so it does not interrupt typing.
 */
export function PasswordRequirements({ value, className }: PasswordRequirementsProps) {
  const rules = passwordRuleState(value);
  const { passed, total } = passwordStrength(value);
  const pct = (passed / total) * 100;

  const barTone =
    passed === total
      ? "bg-success"
      : passed >= 3
        ? "bg-warning"
        : passed > 0
          ? "bg-clay"
          : "bg-line";

  return (
    <div className={cn("rounded-md border border-line bg-secondary/60 p-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-ink">Password must contain</p>
        <p
          className={cn(
            "font-mono text-xs tabular-nums",
            passed === total ? "text-success" : "text-ink-500",
          )}
        >
          {passed}/{total}
        </p>
      </div>

      {/* Strength meter */}
      <div
        className="mt-2 h-1 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={passed}
        aria-label="Password strength"
      >
        <div
          className={cn("h-full rounded-full transition-[width] duration-300", barTone)}
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="sr-only" aria-live="polite">
        {STRENGTH_LABELS[passed]} password. {passed} of {total} requirements met.
      </p>

      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors",
              rule.passed ? "text-success" : "text-ink-500",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "grid size-4 shrink-0 place-items-center rounded-full transition-colors",
                rule.passed
                  ? "bg-success text-white dark:text-on-brand"
                  : "border border-line bg-surface text-ink-300",
              )}
            >
              {rule.passed ? (
                <Check className="size-2.5" strokeWidth={3.5} />
              ) : (
                <X className="size-2.5" strokeWidth={3} />
              )}
            </span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
