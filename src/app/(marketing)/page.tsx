import { Suspense } from "react";

import {
  CategorySection,
  CategorySectionFallback,
} from "@/components/home/category-section";
import {
  FeaturedListings,
  FeaturedListingsFallback,
} from "@/components/home/featured-listings";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorks } from "@/components/home/how-it-works";
import { PromotionalSection } from "@/components/home/promotional-section";
import {
  TestimonialsSection,
  TestimonialsSectionFallback,
} from "@/components/home/testimonials-section";
import { TrustSection } from "@/components/home/trust-section";

/**
 * The API-backed sections each sit in their own Suspense boundary, so the
 * hero and the static sections paint immediately and each data section
 * streams in behind a skeleton of its own shape — never a blank screen
 * (docs/04 §6.7, docs/05 §4).
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />

      <Suspense fallback={<CategorySectionFallback />}>
        <CategorySection />
      </Suspense>

      <Suspense fallback={<FeaturedListingsFallback />}>
        <FeaturedListings />
      </Suspense>

      <HowItWorks />
      <PromotionalSection />

      <Suspense fallback={<TestimonialsSectionFallback />}>
        <TestimonialsSection />
      </Suspense>

      <TrustSection />
    </>
  );
}
