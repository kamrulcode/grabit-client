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
