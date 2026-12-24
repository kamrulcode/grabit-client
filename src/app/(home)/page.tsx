import { Suspense } from "react";

import { BrandMarquee } from "@/components/home/brand-marquee";
import {
  CategorySection,
  CategorySectionFallback,
} from "@/components/home/category-section";
import {
  FeaturedListings,
  FeaturedListingsFallback,
} from "@/components/home/featured-listings";
import { FlashSale } from "@/components/home/flash-sale";
import { HeroSection } from "@/components/home/hero-section";
import { PromoBanner } from "@/components/home/promo-banner";
import { SafeguardsSection } from "@/components/home/safeguards-section";
import { StepsSection } from "@/components/home/steps-section";
import {
  TestimonialsSection,
  TestimonialsSectionFallback,
} from "@/components/home/testimonials-section";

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

      <Suspense fallback={<FeaturedListingsFallback />}>
        <FeaturedListings />
      </Suspense>

      <PromoBanner />
      <FlashSale />

      <Suspense fallback={<CategorySectionFallback />}>
        <CategorySection />
      </Suspense>

      <BrandMarquee />
      <StepsSection />
      <SafeguardsSection />

      <Suspense fallback={<TestimonialsSectionFallback />}>
        <TestimonialsSection />
      </Suspense>
    </>
  );
}
