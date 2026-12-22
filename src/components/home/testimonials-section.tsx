import Image from "next/image";
import { Quote, Star } from "lucide-react";

import { TestimonialCardSkeleton } from "@/components/feedback/skeletons";
import { SectionHeading } from "@/components/shared/section-heading";
import { reviewsService, type Testimonial } from "@/lib/api";
import { cn } from "@/lib/utils";

const TESTIMONIAL_LIMIT = 3;

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <section className="border-b border-line bg-paper py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="From the community"
          title="What buyers say"
          description="Reviews left by buyers after their orders were delivered."
          align="center"
        />
        {children}
      </div>
    </section>
  );
}

/** Streamed while the testimonials request is in flight. */
export function TestimonialsSectionFallback() {
  return (
    <SectionShell>
      <div aria-hidden="true" className="mt-12 grid gap-4 md:grid-cols-3 lg:gap-6">
        {Array.from({ length: TESTIMONIAL_LIMIT }, (_, i) => (
          <TestimonialCardSkeleton key={i} />
        ))}
      </div>
    </SectionShell>
  );
}

function Rating({ value }: { value: number }) {
  return (
    <p className="flex items-center gap-0.5" aria-label={`Rated ${value} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={cn(
            "size-4",
            i < value ? "fill-brand-dark text-brand-dark" : "text-line",
          )}
        />
      ))}
    </p>
  );
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure className="flex h-full flex-col rounded-md border border-line bg-surface p-6">
      <Quote
        className="size-6 shrink-0 text-brand-dark"
        aria-hidden="true"
        strokeWidth={2.5}
      />

      <Rating value={testimonial.rating} />

      <blockquote className="mt-3 flex-1 text-pretty text-sm leading-relaxed text-ink-700">
        <p className="line-clamp-5">{testimonial.comment}</p>
      </blockquote>

      <figcaption className="mt-auto flex items-center gap-3 pt-6">
        {testimonial.reviewerImage ? (
          <Image
            src={testimonial.reviewerImage}
            alt=""
            width={40}
            height={40}
            className="size-10 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-10 place-items-center rounded-full bg-primary-tint text-xs font-semibold text-primary"
          >
            {testimonial.reviewerName.slice(0, 1).toUpperCase()}
          </span>
        )}

        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">
            {testimonial.reviewerName}
          </span>
          <span className="block truncate text-xs text-ink-500">
            Bought from {testimonial.sellerName} · {testimonial.postedAgo}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

/**
 * Testimonials, from `GET /reviews/testimonials` — reviews rated 4 or better
 * (docs/05 §4 item 6, resolving inconsistency I-13: there is no testimonials
 * collection, so they are sourced from real reviews).
 *
 * The section is **omitted entirely** when there is nothing to show, rather
 * than rendering an empty slot — and a failure is treated the same way, since
 * social proof is optional decoration and an error panel here would be louder
 * than the content it replaces.
 */
export async function TestimonialsSection() {
  let testimonials: Testimonial[] = [];

  try {
    testimonials = await reviewsService.testimonials(TESTIMONIAL_LIMIT, {
      next: { revalidate: 600 },
      anonymous: true,
    });
  } catch {
    return null;
  }

  if (testimonials.length === 0) return null;

  return (
    <SectionShell>
      <ul className="mt-12 grid gap-4 md:grid-cols-3 lg:gap-6">
        {testimonials.map((testimonial) => (
          <li key={testimonial.id} className="h-full">
            <TestimonialCard testimonial={testimonial} />
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
