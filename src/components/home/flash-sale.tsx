import Image from "next/image";
import Link from "next/link";

import { Countdown } from "@/components/home/countdown";
import { homeContainer } from "@/components/home/styles";
import { Reveal } from "@/components/motion/reveal";
import { flashSale } from "@/data/home";

export function FlashSale() {
  return (
    <section className="overflow-hidden bg-paper pb-12 pt-3">
      {/*
        Decorative band. The copies loop seamlessly: the track slides by half
        its width, and each half is wider than the screen. The gradient keeps
        the tops of the letters solid and fades their lower part; the padding
        stops the clipped-to-text paint from shaving the edges.
      */}
      <div aria-hidden="true" className="select-none overflow-hidden">
        <p className="flex w-max animate-marquee animation-duration-40s">
          {Array.from({ length: 4 }, (_, index) => (
            <span
              key={index}
              className="whitespace-nowrap bg-linear-to-b from-ink/60 from-40% to-ink/30 to-90% bg-clip-text px-[0.3em] py-[0.05em] text-[clamp(3.25rem,10vw,8.5rem)] font-extrabold uppercase leading-[1.2] tracking-tighter text-transparent"
            >
              Fastest-selling gear
            </span>
          ))}
        </p>
      </div>

      <div className={homeContainer}>
        <Reveal className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-sans text-[1.75rem] font-bold tracking-tight text-ink">
              Flash Sale
            </h2>
            <p className="text-xs text-ink-500">Hurry! Offers end soon.</p>
          </div>
          <Countdown endsAt={flashSale.endsAt} />
        </Reveal>

        <ul className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {flashSale.items.map((item, index) => (
            <Reveal as="li" key={item.image} index={index}>
              <Link
                href={`/listings?search=${item.search}`}
                className="group relative block aspect-square overflow-hidden rounded-xl"
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-[#14344c] via-[#14344c]/70 to-transparent px-4 pb-3 pt-12 text-[#faf8f4]">
                  <span className="block text-[0.625rem] text-[#bacad4]">
                    Incredible intelligence
                  </span>
                  <span className="block text-sm font-bold">{item.name}</span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
