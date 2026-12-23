/**
 * Transport types for the Grabit REST API.
 * Mirrors the envelope defined in docs/08-api-documentation.md §1.
 */

/** Field-level validation failure, as returned with a 422. */
export interface ApiFieldError {
  field: string;
  message: string;
}

/** Pagination block returned by every list endpoint. */
export interface ApiMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessEnvelope<T> {
  success: true;
  message: string;
  data: T;
  meta?: ApiMeta;
  /** Some endpoints add a summary block alongside the rows. */
  summary?: Record<string, unknown>;
}

export interface ApiErrorEnvelope {
  success: false;
  message: string;
  errors?: ApiFieldError[];
}

export type ApiEnvelope<T> = ApiSuccessEnvelope<T> | ApiErrorEnvelope;

/** What callers get back: the payload plus whatever metadata came with it. */
export interface ApiResult<T> {
  data: T;
  message: string;
  meta?: ApiMeta;
  summary?: Record<string, unknown>;
  status: number;
}

/** A list response, narrowed so `meta` is guaranteed. */
export interface PaginatedResult<T> extends ApiResult<T[]> {
  meta: ApiMeta;
}

/** Query parameters shared by every list endpoint (docs/08 §1). */
export interface PaginationQuery {
  page?: number;
  /** Max 100, rejected above that by the API. */
  limit?: number;
  sort?: string;
  search?: string;
}

/**
 * Anything acceptable as a query-string value. Arrays are serialised as
 * repeated keys (`?condition=used&condition=like-new`), which is what the
 * listings endpoint expects for its multi-select filters.
 */
export type QueryValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ReadonlyArray<string | number | boolean>;

export type QueryParams = Record<string, QueryValue>;

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export interface RequestOptions {
  method?: HttpMethod;
  /** Serialised to JSON unless it is FormData, which is passed through. */
  body?: unknown;
  query?: QueryParams;
  headers?: Record<string, string>;
  /** Skip attaching the bearer token even if one is available. */
  anonymous?: boolean;
  /** Override the default timeout for a slow endpoint. */
  timeoutMs?: number;
  /** Called with 0–1 as the body is sent. Browser only. */
  onUploadProgress?: (fraction: number) => void;
  /** `blob` returns a successful body as a file instead of reading JSON. */
  as?: "blob";
  /** Caller-supplied abort signal; combined with the timeout signal. */
  signal?: AbortSignal;
  /** Next.js fetch cache options, for Server Component calls. */
  next?: { revalidate?: number | false; tags?: string[] };
  cache?: RequestCache;
}
