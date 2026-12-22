import { createElement } from "react";
import type { LucideProps } from "lucide-react";

import { categoryIconFor } from "@/data/categories";

/** The icon for a category slug, falling back to a generic grid mark. */
export function CategoryIcon({ slug, ...props }: { slug: string } & LucideProps) {
  return createElement(categoryIconFor(slug), { "aria-hidden": true, ...props });
}
