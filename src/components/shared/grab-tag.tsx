import { cn } from "@/lib/utils";

const formatter = new Intl.NumberFormat("en-BD");

interface GrabTagProps {
  /** Price in whole Taka. */
  price: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * The Grab Tag — Grabit's signature price chip, shaped like a physical
 * price tag with a notched left edge and a punched hole.
 * Spec: docs/04-ui-ux-design.md, motif #1.
 */
export function GrabTag({ price, size = "md", className }: GrabTagProps) {
  return (
    <span
      className={cn(
        "grab-tag inline-flex items-center gap-1.5 bg-brand font-mono font-bold text-on-brand tabular-nums",
        size === "sm" && "py-1 pl-4 pr-2.5 text-xs",
        size === "md" && "py-1.5 pl-5 pr-3 text-base",
        size === "lg" && "py-2 pl-6 pr-4 text-2xl",
        className,
      )}
    >
      <span aria-hidden="true" className="grab-tag-hole" />
      <span className="sr-only">Price: </span>৳&nbsp;{formatter.format(price)}
    </span>
  );
}
