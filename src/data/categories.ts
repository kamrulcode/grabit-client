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
