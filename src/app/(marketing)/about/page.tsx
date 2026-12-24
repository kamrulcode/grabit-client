import type { Metadata } from "next";
import { ChartNoAxesColumn, SearchX, ShieldOff, Wallet } from "lucide-react";

import { HowItWorks } from "@/components/home/how-it-works";
import { TrustSection } from "@/components/home/trust-section";
import { Reveal } from "@/components/motion/reveal";
import { hoverLift } from "@/components/motion/styles";
import { CtaPanel } from "@/components/shared/cta-panel";
import { PageHero } from "@/components/shared/page-hero";
import { SectionHeading } from "@/components/shared/section-heading";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About us",
  description:
    "Why Grabit exists and how moderation keeps second-hand trading safer.",
};

/** The four failures of social-media selling — docs/01 §2. */
const problems = [
  {
    title: "No way to verify anyone",
    description: "Buyers cannot check the seller, the product's condition or whether it is real.",
    Icon: ShieldOff,
  },
  {
    title: "No real search",
    description: "Finding one product in a given price range means scrolling through everything.",
    Icon: SearchX,
  },
  {
    title: "Risky payments",
    description: "Deals run on cash or manual transfers, with nothing to fall back on.",
    Icon: Wallet,
  },
  {
    title: "No accountability",
    description: "Nobody can see fraudulent behaviour, so it simply carries on.",
    Icon: ChartNoAxesColumn,
  },
];

/** About — docs/05 §9. */
export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Grabit"
        title="Second-hand, without the guesswork"
        description="Grabit is a community marketplace where people sell what they no longer need and others find it nearby, with sellers and listings reviewed before anyone sees them."
      />

      <section className="border-b border-line bg-paper py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="The problem we solve"
            title="Buy-and-sell groups were never built for trust"
            align="center"
          />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {problems.map(({ title, description, Icon }, index) => (
              <Reveal as="li" key={title} index={index} className={cn("h-full rounded-md border border-line bg-surface p-6", hoverLift)}>
                <Icon className="size-7 text-clay-700" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{description}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <TrustSection />
      <HowItWorks />
      <CtaPanel />
    </>
  );
}
