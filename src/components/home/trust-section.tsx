import { ClipboardCheck, Lock, MessageSquareQuote, UserCheck } from "lucide-react";

import { Reveal } from "@/components/motion/reveal";
import { hoverLift } from "@/components/motion/styles";
import { SectionHeading } from "@/components/shared/section-heading";
import { cn } from "@/lib/utils";

/**
 * These describe how the Grabit platform is designed to work, as specified in
 * docs/10-business-workflows.md and docs/11-payment-workflow.md. They are not
 * claims about integrations that are live today — nothing is wired up yet.
 */
export const trustFeatures = [
  {
    title: "Reviewed seller applications",
    description:
      "Anyone who wants to sell submits a business profile and an identity document. An admin reviews it before the account can list anything.",
    Icon: UserCheck,
  },
  {
    title: "Approved product listings",
    description:
      "Every listing enters a moderation queue. It only reaches the public marketplace once an admin has approved it, and rejections come with a reason.",
    Icon: ClipboardCheck,
  },
  {
    title: "Secure payment workflow",
    description:
      "Payments are designed to be verified on Grabit's own servers before an order is confirmed, with the charged amount read from the database.",
    Icon: Lock,
  },
  {
    title: "Buyer reviews",
    description:
      "After delivery, the buyer can leave one review per order. Those ratings build the trust score shown on every seller's listings.",
    Icon: MessageSquareQuote,
  },
];

export function TrustSection() {
  return (
    <section id="trust" className="bg-surface py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Trust and safety"
          title="Why Grabit is built differently"
          description="Four safeguards are designed into the platform, so buying second-hand does not mean taking someone's word for it."
          align="center"
        />

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:gap-6">
          {trustFeatures.map(({ title, description, Icon }, index) => (
            <Reveal
              as="li"
              key={title}
              index={index}
              className={cn("flex h-full gap-5 rounded-md border border-line bg-paper p-6 lg:p-8", hoverLift)}
            >
              <span className="grid size-12 shrink-0 place-items-center rounded-full border border-line bg-surface text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{description}</p>
              </div>
            </Reveal>
          ))}
        </ul>

        <p className="mt-8 text-center text-xs text-ink-500">
          These are the platform&apos;s designed safeguards. Payment, review and approval
          flows are documented but not yet connected in this build.
        </p>
      </div>
    </section>
  );
}
