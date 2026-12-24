import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/** Home page section heading: small eyebrow, sans title, one line of copy. */
export function SectionIntro({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  centered?: boolean;
}) {
  return (
    <Reveal className={cn("max-w-xl", centered && "mx-auto text-center")}>
      <p className="text-[0.625rem] font-bold uppercase tracking-[0.14em] text-ink-500">{eyebrow}</p>
      <h2 className="mt-1.5 font-sans text-[1.75rem] font-bold leading-tight tracking-tight text-balance text-ink sm:text-3xl">
        {title}
      </h2>
      <p className="mt-1.5 text-sm text-pretty text-ink-500">{description}</p>
    </Reveal>
  );
}
