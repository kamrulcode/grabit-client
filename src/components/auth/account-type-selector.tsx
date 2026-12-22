"use client";

import { Check, ShoppingBag, Store } from "lucide-react";

import { cn } from "@/lib/utils";

export type AccountType = "buyer" | "seller";

const OPTIONS = [
  {
    value: "buyer" as const,
    label: "I want to buy",
    description: "Start shopping straight away.",
    Icon: ShoppingBag,
  },
  {
    value: "seller" as const,
    label: "I want to sell",
    description: "An admin reviews your account before you can list.",
    Icon: Store,
  },
];

interface AccountTypeSelectorProps {
  value: AccountType;
  onChange: (value: AccountType) => void;
}

/**
 * Radiogroup rather than two buttons, so arrow keys move between the options
 * and screen readers announce the selected state.
 */
export function AccountTypeSelector({ value, onChange }: AccountTypeSelectorProps) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold text-ink">Account type</legend>

      <div className="grid gap-3 sm:grid-cols-2">
        {OPTIONS.map(({ value: option, label, description, Icon }) => {
          const selected = value === option;

          return (
            <label
              key={option}
              className={cn(
                "group relative flex cursor-pointer flex-col gap-1 rounded-md border bg-surface p-4 transition-[border-color,background-color,box-shadow]",
                "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
                selected
                  ? "border-[1.5px] border-primary bg-primary-tint/60"
                  : "border-line hover:border-ink-300",
              )}
            >
              <input
                type="radio"
                name="accountType"
                value={option}
                checked={selected}
                onChange={() => onChange(option)}
                className="sr-only"
              />

              <span className="flex items-center justify-between gap-2">
                <Icon
                  className={cn(
                    "size-5 transition-colors",
                    selected ? "text-primary" : "text-ink-500",
                  )}
                  aria-hidden="true"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-5 place-items-center rounded-full border transition-colors",
                    selected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-line",
                  )}
                >
                  {selected ? <Check className="size-3" strokeWidth={3} /> : null}
                </span>
              </span>

              <span className="mt-1 text-sm font-semibold text-ink">{label}</span>
              <span className="text-xs leading-relaxed text-ink-500">{description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
