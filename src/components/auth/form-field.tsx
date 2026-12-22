"use client";

import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** Rendered to the right of the label, e.g. a "Forgot password?" link. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Label + control + error, wired together for screen readers.
 * The control is expected to read `aria-describedby={`${id}-error`}` and
 * `aria-invalid` from the consuming form.
 */
export function FormField({
  id,
  label,
  error,
  hint,
  action,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
        </Label>
        {action}
      </div>

      {children}

      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-start gap-1.5 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
