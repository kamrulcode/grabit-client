import * as React from "react"
import { cn } from "@/lib/utils"

/** Matches `Input` (docs/04 §6.2). */
function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-32 w-full rounded-md border border-input bg-secondary px-3 py-2 text-base transition-colors outline-none placeholder:text-ink-500 focus-visible:border-primary focus-visible:bg-surface focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:bg-danger-tint md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
