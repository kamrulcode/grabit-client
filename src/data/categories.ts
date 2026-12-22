import {
  BookOpen,
  Car,
  Dumbbell,
  LayoutGrid,
  Shirt,
  Smartphone,
  Sofa,
  Tv,
  type LucideIcon,
} from "lucide-react";

import type { CategorySummary } from "@/types";

export interface CategoryCardData extends CategorySummary {
  icon: LucideIcon;
}

/**
 * Slug → icon. The API returns a category `image`, but the homepage cards are
 * icon-led by design (docs/04 §6.3), so the mapping is a presentation concern
 * and stays on the client. Unknown slugs fall back to the generic grid mark,
 * so a category added in the admin panel still renders correctly.
 */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  electronics: Tv,
  mobiles: Smartphone,
  vehicles: Car,
  fashion: Shirt,
  "home-living": Sofa,
  sports: Dumbbell,
  books: BookOpen,
  others: LayoutGrid,
};

export function categoryIconFor(slug: string): LucideIcon {
  return CATEGORY_ICONS[slug] ?? LayoutGrid;
}

/**
 * Static sample categories for the homepage.
 * Replaced by `GET /categories?isActive=true&withCounts=true` once the API lands.
 */
export const categories: CategoryCardData[] = [
  {
    id: "cat-electronics",
    name: "Electronics",
    slug: "electronics",
    description: "Laptops, audio, cameras",
    listingCount: 1284,
    icon: Tv,
  },
  {
    id: "cat-mobiles",
    name: "Mobiles",
    slug: "mobiles",
    description: "Phones and tablets",
    listingCount: 2316,
    icon: Smartphone,
  },
  {
    id: "cat-vehicles",
    name: "Vehicles",
    slug: "vehicles",
    description: "Cars, bikes, scooters",
    listingCount: 643,
    icon: Car,
  },
  {
    id: "cat-fashion",
    name: "Fashion",
    slug: "fashion",
    description: "Clothing, shoes, watches",
    listingCount: 1057,
    icon: Shirt,
  },
  {
    id: "cat-home-living",
    name: "Home & Living",
    slug: "home-living",
    description: "Furniture and appliances",
    listingCount: 894,
    icon: Sofa,
  },
  {
    id: "cat-sports",
    name: "Sports",
    slug: "sports",
    description: "Fitness and outdoor gear",
    listingCount: 412,
    icon: Dumbbell,
  },
  {
    id: "cat-books",
    name: "Books",
    slug: "books",
    description: "Academic and leisure reading",
    listingCount: 738,
    icon: BookOpen,
  },
  {
    id: "cat-others",
    name: "Others",
    slug: "others",
    description: "Everything else on Grabit",
    listingCount: 526,
    icon: LayoutGrid,
  },
];
