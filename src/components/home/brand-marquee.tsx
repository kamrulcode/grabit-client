import { marqueeBrands } from "@/data/home";
import { cn } from "@/lib/utils";

// Each half must be wider than the screen for the loop to have no gap.
const half = [...marqueeBrands, ...marqueeBrands];

function Tape({ className, reverse = false }: { className: string; reverse?: boolean }) {
  return (
    <div className={cn("absolute left-[-5%] w-[110%] overflow-hidden", className)}>
      <ul
        className={cn(
          "flex w-max animate-marquee py-4 hover:[animation-play-state:paused]",
          reverse && "[animation-direction:reverse]",
        )}
      >
        {[...half, ...half].map((brand, index) => (
          <li
            key={index}
            aria-hidden={index >= marqueeBrands.length || undefined}
            className="flex items-center gap-9 whitespace-nowrap pr-9 text-lg font-bold"
          >
            <span aria-hidden="true" className="text-sm">
              ✦
            </span>
            {brand}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Two crossed bands of brand names. */
export function BrandMarquee() {
  return (
    <section aria-label="Brands" className="relative h-60 overflow-hidden bg-paper sm:h-72">
      <Tape reverse className="top-[63%] rotate-[3.7deg] bg-tape text-[#faf8f4]" />
      <Tape className="top-[17%] -rotate-[3.5deg] bg-brand text-on-brand" />
    </section>
  );
}
