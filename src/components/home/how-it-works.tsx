import Link from "next/link";
import { CreditCard, PackageCheck, Search, Store } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { hoverLift } from "@/components/motion/styles";
import { SectionHeading } from "@/components/shared/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const buyerSteps = [
  {
    step: "01",
    title: "Find a product",
    description:
      "Search or browse by category, then filter by price, condition and location to narrow things down.",
    Icon: Search,
  },
  {
    step: "02",
    title: "Place your order",
    description:
      "Confirm your delivery details and place the order through Grabit, so the purchase is recorded end to end.",
    Icon: CreditCard,
  },
  {
    step: "03",
    title: "Pay and receive it",
    description:
      "Pay securely, the seller ships, you confirm delivery — then leave a review for the next buyer.",
    Icon: PackageCheck,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b border-line bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How Grabit works"
          title="Three steps from browsing to unboxing"
          description="The same workflow applies to every purchase, so both sides know what happens next."
          align="center"
        />

        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {buyerSteps.map(({ step, title, description, Icon }, index) => (
            <Reveal
              as="li"
              key={step}
              index={index}
              className={cn("relative flex h-full flex-col rounded-md border border-line bg-surface p-6 lg:p-8", hoverLift)}
            >
              <span
                aria-hidden="true"
                className="font-mono text-sm font-bold tabular-nums text-ink-500"
              >
                {step}
              </span>

              <span className="mt-4 grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </span>

              <h3 className="mt-5 font-display text-xl font-bold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">{description}</p>
            </Reveal>
          ))}
        </ol>

        {/* Seller side of the same story */}
        <Reveal className="mt-6 flex flex-col gap-6 rounded-md border-[1.5px] border-ink bg-surface p-6 md:flex-row md:items-center md:justify-between lg:p-8">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-on-brand">
              <Store className="size-5" aria-hidden="true" />
            </span>
            <div className="max-w-xl">
              <h3 className="font-display text-xl font-bold text-ink">
                Selling works the same way, in reverse
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-500">
                Apply once to become a seller. Once an admin approves your account you can
                list items, and each listing is reviewed before it reaches buyers. Orders,
                shipping updates and sales figures all live in your seller dashboard.
              </p>
            </div>
          </div>

          <Link
            href="/become-seller"
            className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
          >
            How selling works
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
