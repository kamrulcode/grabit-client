import { ApiError } from "@/lib/api/errors";
import {
  clearAccessToken,
  getAccessToken,
  notifySessionExpired,
} from "@/lib/api/token";
import type {
  ApiEnvelope,
  ApiFieldError,
  ApiResult,
  PaginatedResult,
  QueryParams,
  RequestOptions,
} from "@/lib/api/types";
import { API_TIMEOUT_MS, env } from "@/lib/env";

/**
 * The single place in the client that talks to the Grabit API.
 *
 * Responsibilities, per docs/08 §1 and docs/09 §7.2:
 *  - prefix every path with the configured base URL
 *  - attach the bearer token, and send cookies for same-site auth
 *  - unwrap the `{ success, message, data, meta }` envelope
 *  - normalise every failure into an ApiError
 *  - on a 401, mint a fresh token once and retry; a second 401 signs out
 *  - time out rather than hanging forever
 *
 * Nothing else in the app should call `fetch` against the API directly.
 */

/** Builds a query string, dropping empties and repeating array keys. */
export function toQueryString(params?: QueryParams): string {
  if (!params) return "";

  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;

    if (Array.isArray(value)) {
      for (const item of value) {
        if (item === undefined || item === null || item === "") continue;
        search.append(key, String(item));
      }
      continue;
    }

    search.append(key, String(value));
  }

  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

function buildUrl(path: string, query?: QueryParams) {
  const normalised = path.startsWith("/") ? path : `/${path}`;
  return `${env.apiBaseUrl}${normalised}${toQueryString(query)}`;
}

/** Merges the caller's abort signal with a timeout signal. */
function resolveSignal(timeoutMs: number, external?: AbortSignal) {
  const timeout = AbortSignal.timeout(timeoutMs);
  if (!external) return timeout;

  // AbortSignal.any is available on Node 20+ and all current browsers.
  return typeof AbortSignal.any === "function"
    ? AbortSignal.any([timeout, external])
    : external;
}

function parseFieldErrors(value: unknown): ApiFieldError[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((item) => {
    if (
      item &&
      typeof item === "object" &&
      typeof (item as ApiFieldError).field === "string" &&
      typeof (item as ApiFieldError).message === "string"
    ) {
      return [item as ApiFieldError];
    }
    return [];
  });
}

/** `fetch` cannot report upload progress, so those requests go through XHR. */
function sendWithProgress(
  url: string,
  init: {
    method: string;
    headers: Record<string, string>;
    body: XMLHttpRequestBodyInit;
    signal: AbortSignal;
  },
  onProgress: (fraction: number) => void,
): Promise<Response> {
  return new Promise((resolve, reject) => {
    const { signal } = init;
    if (signal.aborted) {
      reject(signal.reason);
      return;
    }

    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    const settle = () => signal.removeEventListener("abort", abort);

    xhr.open(init.method, url);
    xhr.withCredentials = true;
    for (const [name, value] of Object.entries(init.headers)) {
      xhr.setRequestHeader(name, value);
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    xhr.onload = () => {
      settle();
      resolve(
        new Response(xhr.status === 204 ? null : xhr.responseText, {
          status: xhr.status,
          headers: {
            "content-type": xhr.getResponseHeader("content-type") ?? "",
          },
        }),
      );
    };
    xhr.onerror = () => {
      settle();
      reject(new TypeError("Network request failed"));
    };
    xhr.onabort = () => {
      settle();
      reject(signal.reason);
    };

    signal.addEventListener("abort", abort);
    xhr.send(init.body);
  });
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    const text = await response.text().catch(() => "");
    return text ? { success: false, message: text.slice(0, 300) } : null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function performRequest<T>(
  path: string,
  options: RequestOptions,
  token: string | null,
): Promise<ApiResult<T>> {
  const {
    method = "GET",
    body,
    query,
    headers = {},
    timeoutMs = API_TIMEOUT_MS,
    signal,
    next,
    cache,
    onUploadProgress,
  } = options;

  const url = buildUrl(path, query);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  const requestHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };

  // Let the browser set the multipart boundary itself.
  if (body !== undefined && !isFormData) {
    requestHeaders["Content-Type"] ??= "application/json";
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;

  try {
    if (onUploadProgress && isFormData) {
      response = await sendWithProgress(
        url,
        {
          method,
          headers: requestHeaders,
          body: body as FormData,
          signal: resolveSignal(timeoutMs, signal),
        },
        onUploadProgress,
      );
    } else {
      response = await fetch(url, {
        method,
        headers: requestHeaders,
        body:
          body === undefined
            ? undefined
            : isFormData
              ? (body as FormData)
              : JSON.stringify(body),
        // Needed for Better Auth's session cookie across origins; harmless
        // otherwise. The API must echo an explicit CORS origin for this to
        // work — see docs/14 §10.1.
        credentials: "include",
        signal: resolveSignal(timeoutMs, signal),
        ...(next ? { next } : {}),
        ...(cache ? { cache } : {}),
      });
    }
  } catch (cause) {
    const aborted =
      cause instanceof DOMException &&
      (cause.name === "TimeoutError" || cause.name === "AbortError");

    throw new ApiError(
      aborted
        ? "The request timed out."
        : "Could not reach the Grabit API.",
      {
        isNetworkError: !aborted,
        isTimeout: aborted,
        url,
        cause,
      },
    );
  }

  // A file has no envelope; failures are still JSON and read below.
  if (options.as === "blob" && response.ok) {
    return { data: (await response.blob()) as T, message: "", status: response.status };
  }

  const payload = (await readBody(response)) as ApiEnvelope<T> | null;

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "message" in payload
        ? String((payload as { message?: unknown }).message ?? "")
        : "";

    throw new ApiError(message || `Request failed with status ${response.status}`, {
      status: response.status,
      errors: parseFieldErrors(
        payload && typeof payload === "object" && "errors" in payload
          ? (payload as { errors?: unknown }).errors
          : undefined,
      ),
      url,
      data:
        payload && typeof payload === "object" && "data" in payload
          ? (payload as { data?: unknown }).data
          : undefined,
    });
  }

  // 204 and any other empty success body.
  if (payload === null) {
    return { data: undefined as T, message: "", status: response.status };
  }

  // Tolerate an endpoint that returns a bare payload instead of the envelope.
  if (typeof payload !== "object" || !("success" in payload)) {
    return {
      data: payload as T,
      message: "",
      status: response.status,
    };
  }

  if (payload.success === false) {
    throw new ApiError(payload.message || "Request failed", {
      status: response.status,
      errors: parseFieldErrors(payload.errors),
      url,
    });
  }

  return {
    data: payload.data,
    message: payload.message,
    meta: payload.meta,
    summary: payload.summary,
    status: response.status,
  };
}

/**
 * Makes a request and returns the unwrapped envelope.
 * Throws `ApiError` on any failure.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResult<T>> {
  const token = options.anonymous ? null : await getAccessToken();

  try {
    return await performRequest<T>(path, options, token);
  } catch (error) {
    const shouldRetry =
      error instanceof ApiError &&
      error.isUnauthorized &&
      !options.anonymous &&
      token !== null;

    if (!shouldRetry) throw error;

    // The token may simply have expired — mint a fresh one and try once more.
    clearAccessToken();
    const freshToken = await getAccessToken();

    if (!freshToken) {
      notifySessionExpired();
      throw error;
    }

    try {
      return await performRequest<T>(path, options, freshToken);
    } catch (retryError) {
      if (retryError instanceof ApiError && retryError.isUnauthorized) {
        notifySessionExpired();
      }
      throw retryError;
    }
  }
}

/** Returns just the payload — the common case. */
export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const result = await apiRequest<T>(path, options);
  return result.data;
}

/**
 * For list endpoints. Guarantees `meta`, substituting a single-page block if
 * the endpoint omitted it, so pagination UI never has to null-check.
 */
export async function apiList<T>(
  path: string,
  options: RequestOptions = {},
): Promise<PaginatedResult<T>> {
  const result = await apiRequest<T[]>(path, options);
  const data = Array.isArray(result.data) ? result.data : [];

  return {
    ...result,
    data,
    meta:
      result.meta ??
      {
        page: 1,
        limit: data.length,
        total: data.length,
        totalPages: 1,
      },
  };
}

/** Verb helpers, so services read as `api.get(...)`. */
export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "GET" }),

  list: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiList<T>(path, { ...options, method: "GET" }),

  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method">) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),

  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method">) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),

  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method">) =>
    apiFetch<T>(path, { ...options, method: "PUT", body }),

  delete: <T = void>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
} as const;
