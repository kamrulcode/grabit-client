"use client";

import type { PointerEvent, ReactNode } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import {
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type TargetAndTransition,
} from "motion/react";
import * as m from "motion/react-m";

import { EASE } from "@/components/motion/reveal";
import { heroStage, type HeroLayer } from "@/data/hero";
import { cn } from "@/lib/utils";

const SPRING = { stiffness: 90, damping: 18 };

/** The pointer's position over the stage, each axis from -0.5 to 0.5. */
interface Pointer {
  x: MotionValue<number>;
  y: MotionValue<number>;
}

/**
 * Moves its content against the pointer and the page scroll. A larger `depth`
 * (pixels) reads as closer to the viewer.
 */
function Parallax({
  pointer,
  depth,
  className,
  children,
}: {
  pointer: Pointer;
  depth: number;
  className?: string;
  children: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const x = useTransform(() => (reducedMotion ? 0 : pointer.x.get() * depth));
  const y = useTransform(() => {
    const scrolled = Math.min(scrollY.get(), 600) / 600;
    return reducedMotion ? 0 : pointer.y.get() * depth + scrolled * depth * 1.6;
  });

  return (
    <m.div style={{ x, y }} className={className}>
      {children}
    </m.div>
  );
}

/** A slow bob (px) with a slight rotation (deg), running only while on screen. */
function Float({
  distance,
  turn = 0,
  duration,
  delay = 0,
  className,
  children,
}: {
  distance: number;
  turn?: number;
  duration: number;
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const rest = "translateY(0px) rotate(0deg)";
  const loop: TargetAndTransition = {
    // A `transform` string runs on the compositor, off the main thread.
    transform: [rest, `translateY(${distance}px) rotate(${turn}deg)`, rest],
    transition: { duration, delay, repeat: Infinity, ease: "easeInOut" },
  };

  return (
    <m.div
      initial={{ transform: rest }}
      whileInView={reducedMotion ? undefined : loop}
      className={className}
    >
      {children}
    </m.div>
  );
}

const position = ({ left, top, width }: HeroLayer) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
});

function LayerImage({
  layer,
  sizes,
  className,
}: {
  layer: HeroLayer;
  sizes: string;
  className?: string;
}) {
  return (
    <Image
      src={layer.src}
      alt=""
      width={layer.size[0]}
      height={layer.size[1]}
      sizes={sizes}
      loading="eager"
      draggable={false}
      className={cn("h-auto w-full select-none", className)}
    />
  );
}

const badges = [
  {
    title: "Approved",
    text: "by admin",
    // Above the artwork on phones, where there is no free space inside it.
    position: "right-0 -top-9 sm:right-auto sm:left-[56%] sm:-top-[4%]",
    float: -7,
  },
  {
    title: "Reviewed",
    text: "before it goes live",
    position: "left-0 -bottom-10 sm:-left-[3%] sm:bottom-auto sm:top-[63%]",
    float: 7,
  },
];

/** The layered hero illustration with its floating products and badges. */
export function HeroVisual() {
  const reducedMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const pointer = { x: useSpring(pointerX, SPRING), y: useSpring(pointerY, SPRING) };

  function track(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - box.left) / box.width - 0.5);
    pointerY.set((event.clientY - box.top) / box.height - 0.5);
  }

  function settle() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    // The margin on phones makes room for the two badges.
    <div
      onPointerMove={track}
      onPointerLeave={settle}
      className="relative mx-auto my-8 w-full max-w-2xl sm:my-0 lg:max-w-none"
    >
      {/* The stage keeps its shape while images load, so nothing shifts. */}
      <div role="img" aria-label={heroStage.alt} className="relative aspect-[1570/860]">
        {/* Soft glow, orbit arc and the ground the scene stands on */}
        <span
          aria-hidden="true"
          className="absolute -inset-x-[4%] -top-[14%] bottom-0 rounded-t-full bg-radial-[at_50%_70%] from-brand/20 via-brand/5 to-transparent to-70% dark:from-ink/10 dark:via-ink/5"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-[2%] -top-[9%] bottom-[9%] rounded-[50%] border border-dashed border-brand/25 dark:border-ink/15"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-[6%] -bottom-[3%] h-[11%] rounded-[50%] bg-ink/10 blur-md dark:bg-black/35"
        />

        <Parallax pointer={pointer} depth={5} className="absolute inset-0">
          <m.div
            data-reveal=""
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="absolute"
            style={position(heroStage.scene)}
          >
            <LayerImage
              layer={heroStage.scene}
              sizes="(min-width: 1024px) 30rem, 70vw"
            />
          </m.div>
        </Parallax>

        <Parallax pointer={pointer} depth={10} className="absolute inset-0">
          <m.div
            data-reveal=""
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.35 }}
            whileHover={reducedMotion ? undefined : { x: -6 }}
            className="absolute"
            style={position(heroStage.scooter)}
          >
            <LayerImage layer={heroStage.scooter} sizes="(min-width: 1024px) 11rem, 25vw" />
          </m.div>
        </Parallax>

        {heroStage.products.map((product, index) => (
          <Parallax
            key={product.src}
            pointer={pointer}
            depth={16}
            className="pointer-events-none absolute inset-0"
          >
            <m.div
              data-reveal=""
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 180,
                damping: 16,
                delay: 0.3 + index * 0.12,
              }}
              className="pointer-events-auto absolute"
              style={position(product)}
            >
              {/* The hover target stays put; only what is inside it moves. */}
              <m.div whileHover={reducedMotion ? undefined : "hover"}>
                <Float
                  distance={index % 2 ? 9 : -9}
                  turn={index % 2 ? -1.5 : 1.5}
                  duration={5 + index * 0.6}
                  delay={index * 0.4}
                >
                  <m.div
                    variants={{ hover: { scale: 1.12, y: -6, rotate: product.tilt } }}
                    transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  >
                    <LayerImage
                      layer={product}
                      sizes="(min-width: 1024px) 7rem, 15vw"
                      className="drop-shadow-[0_8px_14px_rgb(14_38_57/0.22)]"
                    />
                  </m.div>
                </Float>
              </m.div>
            </m.div>
          </Parallax>
        ))}

        {heroStage.tags.map((tag, index) => (
          <Parallax
            key={tag.src}
            pointer={pointer}
            depth={22}
            className="pointer-events-none absolute inset-0"
          >
            <m.div
              data-reveal=""
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.8 + index * 0.15 }}
              className="absolute"
              style={position(tag)}
            >
              <Float distance={index ? 8 : -8} turn={index ? -9 : 9} duration={4 + index}>
                <LayerImage layer={tag} sizes="3rem" />
              </Float>
            </m.div>
          </Parallax>
        ))}
      </div>

      {badges.map(({ title, text, position, float }, index) => (
        <m.div
          key={title}
          data-reveal=""
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 16, delay: 0.9 + index * 0.2 }}
          className={cn("absolute z-10", position)}
        >
          <Float distance={float} duration={4.5 + index}>
            <div className="flex items-center gap-2 rounded-lg border border-line/60 bg-surface/95 py-1.5 pl-2 pr-3 shadow-lg dark:border-line">
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full bg-brand text-white"
              >
                <Check className="size-3.5" strokeWidth={3} />
              </span>
              <p className="whitespace-nowrap text-[0.625rem] leading-tight text-ink-500">
                <span className="block text-xs font-bold text-ink">{title}</span>
                {text}
              </p>
            </div>
          </Float>
        </m.div>
      ))}
    </div>
  );
}
