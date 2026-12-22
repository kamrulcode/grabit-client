"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Dialog } from "@base-ui/react/dialog";
import { ChevronLeft, ChevronRight, Expand, ImageOff, X } from "lucide-react";

import { cn } from "@/lib/utils";

const SWIPE_PX = 40;

/**
 * 4:3 main photo with thumbnails, arrow-key and swipe navigation, and a
 * lightbox (docs/05 §6). Dots replace thumbnails on small screens.
 */
export function ImageGallery({
  images,
  alt,
  children,
}: {
  images: string[];
  alt: string;
  /** Overlay for the top-left corner, e.g. the condition stamp. */
  children?: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<number | null>(null);
  const count = images.length;

  if (count === 0) {
    return (
      <div className="relative grid aspect-[4/3] place-items-center rounded-lg border border-line bg-paper-200 text-ink-300">
        <ImageOff className="size-12" aria-hidden="true" />
        <span className="sr-only">No photos for this listing</span>
        <div className="absolute left-4 top-4">{children}</div>
      </div>
    );
  }

  const active = Math.min(index, count - 1);
  const step = (delta: number) => setIndex((active + delta + count) % count);

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowLeft") step(-1);
    if (event.key === "ArrowRight") step(1);
  }

  const swipeHandlers = {
    onTouchStart: (event: React.TouchEvent) => {
      touchStart.current = event.touches[0].clientX;
    },
    onTouchEnd: (event: React.TouchEvent) => {
      if (touchStart.current === null) return;
      const delta = event.changedTouches[0].clientX - touchStart.current;
      touchStart.current = null;
      if (Math.abs(delta) > SWIPE_PX) step(delta > 0 ? -1 : 1);
    },
  };

  const arrow =
    "absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface/90 text-ink backdrop-blur-sm hover:border-ink";

  return (
    <Dialog.Root>
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="Listing photos"
        onKeyDown={handleKeyDown}
      >
        <div
          className="relative aspect-[4/3] overflow-hidden rounded-lg border border-line bg-paper-200"
          {...swipeHandlers}
        >
          <Image
            src={images[active]}
            alt={`${alt} (photo ${active + 1} of ${count})`}
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />

          <div className="pointer-events-none absolute left-4 top-4">{children}</div>

          <Dialog.Trigger
            aria-label="Open full-screen photo viewer"
            className="absolute right-3 top-3 grid size-10 place-items-center rounded-full border border-line bg-surface/90 text-ink backdrop-blur-sm hover:border-ink"
          >
            <Expand className="size-4" aria-hidden="true" />
          </Dialog.Trigger>

          {count > 1 ? (
            <>
              <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={cn(arrow, "left-3")}>
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button type="button" aria-label="Next photo" onClick={() => step(1)} className={cn(arrow, "right-3")}>
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
              <div aria-hidden="true" className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 sm:hidden">
                {images.map((src, i) => (
                  <span
                    key={`${src}-${i}`}
                    className={cn("size-2 rounded-full", i === active ? "bg-brand" : "bg-surface/70")}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>

        {count > 1 ? (
          <ul className="mt-3 hidden grid-cols-5 gap-3 sm:grid lg:grid-cols-6">
            {images.map((src, i) => (
              <li key={`${src}-${i}`}>
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === active ? "true" : undefined}
                  className={cn(
                    "relative block aspect-[4/3] w-full overflow-hidden rounded-md border-2",
                    i === active ? "border-primary" : "border-transparent hover:border-ink-300",
                  )}
                >
                  <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-[60] bg-black/85" />
        <Dialog.Popup
          onKeyDown={handleKeyDown}
          className="fixed inset-4 z-[61] flex flex-col outline-none sm:inset-10"
          {...swipeHandlers}
        >
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          <div className="flex items-center justify-between text-white">
            <p className="font-mono text-sm tabular-nums">
              {active + 1} / {count}
            </p>
            <Dialog.Close
              aria-label="Close photo viewer"
              className="grid size-10 place-items-center rounded-full border border-white/30 hover:border-white"
            >
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <div className="relative mt-3 flex-1">
            <Image
              src={images[active]}
              alt={`${alt} (photo ${active + 1} of ${count})`}
              fill
              sizes="100vw"
              className="object-contain"
            />
            {count > 1 ? (
              <>
                <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={cn(arrow, "left-0")}>
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button type="button" aria-label="Next photo" onClick={() => step(1)} className={cn(arrow, "right-0")}>
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </>
            ) : null}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
