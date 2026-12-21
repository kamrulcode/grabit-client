import { ListingCard } from "@/components/shared/listing-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { featuredListings } from "@/data/listings";

export function FeaturedListings() {
  return (
    <section id="listings" className="border-b border-line bg-surface py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Fresh on Grabit"
          title="Featured listings"
          description="Hand-picked items from approved sellers across Bangladesh."
          action={{ label: "Explore all listings", href: "/listings" }}
        />

        <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6 xl:grid-cols-4">
          {featuredListings.map((listing, index) => (
            <li key={listing.id} className="h-full">
              <ListingCard listing={listing} priority={index < 4} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
