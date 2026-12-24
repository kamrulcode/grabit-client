import { Reveal } from "@/components/motion/reveal";

/** Compact page header for content pages. */
export function PageHero({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="overflow-hidden border-b border-line bg-paper-200 py-12 lg:py-16">
      <Reveal from="left" className="mx-auto max-w-7xl px-4 text-center sm:px-6 md:text-left lg:px-8">
        <p className="text-overline uppercase text-primary">{eyebrow}</p>
        <h1 className="mt-3 font-display text-display-md text-balance text-ink">{title}</h1>
        <p className="mx-auto mt-3 max-w-[68ch] text-body-lg text-pretty text-ink-500 md:mx-0">
          {description}
        </p>
      </Reveal>
    </header>
  );
}
