import { api } from "@/lib/api/client";
import type {
  PaginatedResult,
  PaginationQuery,
  QueryParams,
  RequestOptions,
} from "@/lib/api/types";

type ReadOptions = Omit<RequestOptions, "method" | "body" | "query">;
type WriteOptions = Omit<RequestOptions, "method" | "body">;

/**
 * Builds the five calls every REST collection shares, so a module-specific
 * service only has to declare the shapes it deals in and add the endpoints
 * that are genuinely its own.
 *
 *   const categories = createResourceService<Category, CreateInput>("/categories");
 *   await categories.list({ isActive: true });
 *   await categories.get("electronics");
 */
export function createResourceService<
  TEntity,
  TCreate = Partial<TEntity>,
  TUpdate = Partial<TCreate>,
  TQuery extends PaginationQuery = PaginationQuery,
>(basePath: string) {
  return {
    basePath,

    list: (query?: TQuery, options?: ReadOptions): Promise<PaginatedResult<TEntity>> =>
      // TypeScript only infers an implicit index signature for type aliases,
      // not for interfaces, so a generic `TQuery` can never structurally
      // satisfy `QueryParams` however compatible its members are. The widening
      // is safe: `toQueryString` reads values defensively and stringifies.
      api.list<TEntity>(basePath, {
        ...options,
        query: query as unknown as QueryParams,
      }),

    get: (id: string, options?: ReadOptions): Promise<TEntity> =>
      api.get<TEntity>(`${basePath}/${id}`, options),

    create: (payload: TCreate, options?: WriteOptions): Promise<TEntity> =>
      api.post<TEntity>(basePath, payload, options),

    update: (id: string, payload: TUpdate, options?: WriteOptions): Promise<TEntity> =>
      api.patch<TEntity>(`${basePath}/${id}`, payload, options),

    remove: (id: string, options?: ReadOptions): Promise<void> =>
      api.delete<void>(`${basePath}/${id}`, options),
  };
}

export type ResourceService<
  TEntity,
  TCreate = Partial<TEntity>,
  TUpdate = Partial<TCreate>,
  TQuery extends PaginationQuery = PaginationQuery,
> = ReturnType<typeof createResourceService<TEntity, TCreate, TUpdate, TQuery>>;
