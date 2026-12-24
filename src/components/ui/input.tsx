import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        // Grabit form control — docs/04 §6.2: 44px tall, paper-200 fill,
        // 10px radius, lime focus ring, border turns Grab Green on focus.
        "h-11 w-full min-w-0 rounded-md border border-input bg-secondary px-3 py-1 text-base transition-colors outline-none file:inline-flex file:h-8 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-ink-500 focus-visible:border-primary focus-visible:bg-surface focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:bg-danger-tint md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
