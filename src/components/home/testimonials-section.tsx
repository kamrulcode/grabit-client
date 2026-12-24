import { TestimonialCarousel } from "@/components/home/testimonial-carousel";
import { sampleTestimonials } from "@/data/home";
import { reviewsService, type Testimonial } from "@/lib/api";

const TESTIMONIAL_LIMIT = 5;

/** Streamed while the testimonials request is in flight. */
export function TestimonialsSectionFallback() {
  return <div aria-hidden="true" className="h-[28rem] bg-surface" />;
}

/**
 * Testimonials, from `GET /reviews/testimonials` — reviews rated 4 or better
 * (docs/05 §4 item 6, resolving inconsistency I-13: there is no testimonials
 * collection, so they are sourced from real reviews).
 *
 * With none to show, or when the request fails, the carousel holds sample
 * slides that say they are samples.
 */
export async function TestimonialsSection() {
  let testimonials: Testimonial[] = [];

  try {
    testimonials = await reviewsService.testimonials(TESTIMONIAL_LIMIT, {
      next: { revalidate: 600 },
      anonymous: true,
    });
  } catch {
    testimonials = [];
  }

  if (testimonials.length === 0) {
    return <TestimonialCarousel slides={sampleTestimonials} sample />;
  }

  return (
    <TestimonialCarousel
      sample={false}
      slides={testimonials.map((item) => ({
        id: item.id,
        quote: item.comment,
        name: item.reviewerName,
        detail: `Bought from ${item.sellerName}`,
        image: item.reviewerImage,
      }))}
    />
  );
}
