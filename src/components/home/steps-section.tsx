import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";

import { buyerSteps } from "@/components/home/how-it-works";
import { SectionIntro } from "@/components/home/section-intro";
import { Reveal } from "@/components/motion/reveal";
import { hoverLift } from "@/components/motion/styles";
import { homeContainer, navyButton } from "@/components/home/styles";
import { cn } from "@/lib/utils";

const iconCircle = "grid size-10 shrink-0 place-items-center rounded-full bg-brand text-on-brand";

/** The home page's take on "How it works"; `/about` keeps the original. */
export function StepsSection() {
  return (
    <section id="how-it-works" className="scroll-mt-16 bg-paper pb-14 pt-6">
      <div className={homeContainer}>
        <SectionIntro
          centered
          eyebrow="How Grabit works"
          title="Three steps from browsing to unboxing"
          description="The same workflow applies to every purchase, so both sides know what happens next."
        />

        <ol className="mt-7 grid gap-4 md:grid-cols-3">
          {buyerSteps.map(({ step, title, description, Icon }, index) => (
            <Reveal as="li" key={step} index={index} className={cn("rounded-md bg-paper-200 p-5", hoverLift)}>
              <div className="flex items-center justify-between">
                <span className={iconCircle}>
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span aria-hidden="true" className="text-2xl font-bold tabular-nums text-ink-500">
                  {step}
                </span>
              </div>
              <h3 className="mt-3 font-sans text-base font-bold text-ink">{title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-500">{description}</p>
            </Reveal>
          ))}
        </ol>

        <Reveal className="mt-6 flex flex-col gap-4 rounded-md bg-strip p-5 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4 md:items-center">
            <span className={iconCircle}>
              <Store className="size-4" aria-hidden="true" />
            </span>
            <div className="max-w-3xl">
              <h3 className="font-sans text-base font-bold text-ink">
                Selling works the same way, in reverse
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-700">
                Apply once to become a seller. Once an admin approves your account you can list
                items, and each listing is reviewed before it reaches buyers. Orders, shipping
                updates and sales figures all live in your seller dashboard.
              </p>
            </div>
          </div>
          <Link href="/become-seller" className={cn(navyButton, "h-10 shrink-0 text-xs")}>
            How selling works
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
