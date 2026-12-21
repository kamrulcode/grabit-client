import { CategorySection } from "@/components/home/category-section";
import { FeaturedListings } from "@/components/home/featured-listings";
import { HeroSection } from "@/components/home/hero-section";
import { HowItWorks } from "@/components/home/how-it-works";
import { PromotionalSection } from "@/components/home/promotional-section";
import { TrustSection } from "@/components/home/trust-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategorySection />
      <FeaturedListings />
      <HowItWorks />
      <PromotionalSection />
      <TrustSection />
    </>
  );
}
