import Link from "next/link";
import { Pencil, ShoppingBag } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import type { PurchaseState } from "@/lib/listing-detail";
import { cn } from "@/lib/utils";

/** The "Grab it" button in all its states (docs/05 §6). */
export function PurchaseCta({
  state,
  className,
}: {
  state: PurchaseState;
  className?: string;
}) {
  const link = cn(buttonVariants({ size: "lg" }), "w-full", className);

  switch (state.kind) {
    case "buy":
    case "sign-in":
      return (
        <Link href={state.href} className={link}>
          <ShoppingBag className="size-5" aria-hidden="true" />
          Grab it
        </Link>
      );
    case "own":
      return (
        <div className={cn("flex w-full flex-col gap-2", className)}>
          <p className="text-sm font-semibold text-ink">This is your listing</p>
          <Link href={state.href} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}>
            <Pencil className="size-4" aria-hidden="true" />
            Edit listing
          </Link>
        </div>
      );
    case "sold":
      return (
        <Button size="lg" disabled className={cn("w-full", className)}>
          Sold
        </Button>
      );
    case "blocked":
      return (
        <div className={cn("flex w-full flex-col gap-2", className)}>
          <Button size="lg" disabled className="w-full">
            Grab it
          </Button>
          <p className="text-sm text-ink-500">{state.reason}</p>
        </div>
      );
  }
}
