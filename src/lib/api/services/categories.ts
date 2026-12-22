import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { PaginationQuery, RequestOptions } from "@/lib/api/types";

import type { CategorySummary } from "@/types";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;

/** Wire shape — docs/08 §5.1. */
export interface ApiCategory {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive: boolean;
  listingCount?: number;
}

export interface CategoryQuery extends PaginationQuery {
  isActive?: boolean;
  withCounts?: boolean;
}

export interface CategoryInput {
  name: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

export function toCategorySummary(input: ApiCategory): CategorySummary {
  return {
    id: input._id,
    name: input.name,
    slug: input.slug,
    description: input.description ?? "",
    listingCount: input.listingCount ?? 0,
    ...(input.image ? { image: input.image } : {}),
    isActive: input.isActive,
  };
}

export const categoriesService = {
  /** Active categories with approved-listing counts, for public surfaces. */
  async list(query?: CategoryQuery, options?: ReadOptions): Promise<CategorySummary[]> {
    const result = await api.list<ApiCategory>(endpoints.categories.root, {
      ...options,
      query: { isActive: true, withCounts: true, ...query },
    });
    return result.data.map(toCategorySummary);
  },

  async get(idOrSlug: string, options?: ReadOptions): Promise<CategorySummary> {
    return toCategorySummary(
      await api.get<ApiCategory>(endpoints.categories.detail(idOrSlug), options),
    );
  },

  /** Admin view — every category, including inactive ones. */
  adminAll(query?: CategoryQuery, options?: ReadOptions) {
    return api.list<ApiCategory>(endpoints.categories.adminAll, {
      ...options,
      query: { withCounts: true, ...query },
    });
  },

  create: (payload: CategoryInput) =>
    api.post<ApiCategory>(endpoints.categories.root, payload),

  update: (id: string, payload: Partial<CategoryInput>) =>
    api.patch<ApiCategory>(endpoints.categories.detail(id), payload),

  /** Returns 409 when listings are still attached — docs/08 §5.4. */
  remove: (id: string) => api.delete(endpoints.categories.detail(id)),
};
