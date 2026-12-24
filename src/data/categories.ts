import {
  BookOpen,
  Car,
  Dumbbell,
  Gem,
  Headphones,
  LayoutGrid,
  Shirt,
  Smartphone,
  Sofa,
  Sparkles,
  ToyBrick,
  Tv,
  type LucideIcon,
} from "lucide-react";

/**
 * Slug → icon and photo. These are presentation concerns, so they stay on the
 * client; a category added in the admin panel falls back to the grid mark.
 */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "electronics-and-gadgets": Headphones,
  "home-and-living": Sofa,
  "fashion-and-clothing": Shirt,
  "sports-and-outdoors": Dumbbell,
  "books-and-stationery": BookOpen,
  "beauty-and-personal-care": Sparkles,
  "jewellery-and-ornaments": Gem,
  "toys-and-baby-products": ToyBrick,
  electronics: Tv,
  mobiles: Smartphone,
  vehicles: Car,
  fashion: Shirt,
  "home-living": Sofa,
  sports: Dumbbell,
  books: BookOpen,
  others: LayoutGrid,
};

/** Unsplash photos, free to use under the Unsplash licence. */
const CATEGORY_PHOTOS: Record<string, string> = {
  "electronics-and-gadgets": "photo-1609081219090-a6d81d3085bf",
  "home-and-living": "photo-1714872245785-674ae3038d21",
  "fashion-and-clothing": "photo-1709916306473-429270ca4448",
  "sports-and-outdoors": "photo-1485965120184-e220f721d03e",
  "books-and-stationery": "photo-1781629784120-3c0cc98b233f",
  "beauty-and-personal-care": "photo-1785581778868-79100f7fe56c",
  "jewellery-and-ornaments": "photo-1793867070289-508bbdc20f95",
  "toys-and-baby-products": "photo-1536293182766-c9c0c4133b55",
};

export function categoryIconFor(slug: string): LucideIcon {
  return CATEGORY_ICONS[slug] ?? LayoutGrid;
}

/** An image set in the admin panel wins; otherwise our photo for the slug. */
export function categoryImageFor(category: { slug: string; image?: string }): string | undefined {
  if (category.image) return category.image;
  const photo = CATEGORY_PHOTOS[category.slug];
  return photo
    ? `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=900&h=900&q=80`
    : undefined;
}
