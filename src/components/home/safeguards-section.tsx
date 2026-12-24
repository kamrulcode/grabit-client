import { SectionIntro } from "@/components/home/section-intro";
import { Reveal } from "@/components/motion/reveal";
import { hoverLift } from "@/components/motion/styles";
import { homeContainer } from "@/components/home/styles";
import { trustFeatures } from "@/components/home/trust-section";
import { cn } from "@/lib/utils";

/** The home page's take on "Trust and safety"; `/about` keeps the original. */
export function SafeguardsSection() {
  return (
    <section id="trust" className="scroll-mt-16 bg-surface pb-10 pt-14">
      <div className={homeContainer}>
        <SectionIntro
          centered
          eyebrow="Trust and safety"
          title="Why Grabit is built differently"
          description="Four safeguards are designed into the platform, so buying second-hand does not mean taking someone's word for it."
        />

        <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {trustFeatures.map(({ title, description, Icon }, index) => (
            <Reveal as="li" key={title} index={index} className={cn("rounded-md bg-paper p-4 pb-7", hoverLift)}>
              <span className="grid size-9 place-items-center rounded-full bg-brand text-on-brand">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-sans text-sm font-bold text-ink">{title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-500">{description}</p>
            </Reveal>
          ))}
        </ul>

        <p className="mt-5 text-center text-[0.6875rem] text-ink-500">
          These are the platform&apos;s designed safeguards. Payment, review and approval flows are
          documented but not yet connected in this build.
        </p>
      </div>
    </section>
  );
}
