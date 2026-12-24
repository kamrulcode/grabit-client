import { Reveal } from "@/components/motion/reveal";
import { SellLink } from "@/components/shared/sell-link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** The lime "start selling" panel that closes content pages (docs/05 §4). */
export function CtaPanel() {
  return (
    <section className="bg-paper py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col items-start gap-5 rounded-lg border-[1.5px] border-on-brand bg-brand p-8 text-on-brand md:flex-row md:items-center md:justify-between lg:p-10">
          <h2 className="max-w-xl font-display text-2xl font-bold text-balance">
            Got something to sell? Grab your first buyer.
          </h2>
          {/* Dark mode's primary is the panel's own orange, so the button goes navy. */}
          <SellLink
            className={cn(
              buttonVariants({ size: "lg" }),
              "dark:bg-on-brand dark:text-band-foreground dark:hover:bg-on-brand/85",
            )}
          />
        </Reveal>
      </div>
    </section>
  );
}
