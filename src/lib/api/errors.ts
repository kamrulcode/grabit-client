import type { ApiFieldError } from "@/lib/api/types";

/**
 * Every failure out of the API client is an ApiError, so callers handle one
 * shape whether the request 404'd, timed out or never left the browser.
 * Status codes follow docs/08-api-documentation.md §1.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly errors: ApiFieldError[];
  /** Set when the request failed before a response arrived. */
  readonly isNetworkError: boolean;
  readonly isTimeout: boolean;
  readonly url?: string;
  /** `data` from a failed response, for the endpoints that still send some. */
  readonly data?: unknown;

  constructor(
    message: string,
    options: {
      status?: number;
      errors?: ApiFieldError[];
      isNetworkError?: boolean;
      isTimeout?: boolean;
      url?: string;
      data?: unknown;
      cause?: unknown;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "ApiError";
    this.status = options.status ?? 0;
    this.errors = options.errors ?? [];
    this.isNetworkError = options.isNetworkError ?? false;
    this.isTimeout = options.isTimeout ?? false;
    this.url = options.url;
    this.data = options.data;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isForbidden() {
    return this.status === 403;
  }

  get isNotFound() {
    return this.status === 404;
  }

  get isConflict() {
    return this.status === 409;
  }

  get isValidationError() {
    return this.status === 422;
  }

  get isRateLimited() {
    return this.status === 429;
  }

  get isServerError() {
    return this.status >= 500;
  }

  /** Field errors keyed by field name, ready to merge into form state. */
  get fieldErrors(): Record<string, string> {
    return this.errors.reduce<Record<string, string>>((acc, item) => {
      if (!(item.field in acc)) acc[item.field] = item.message;
      return acc;
    }, {});
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

/**
 * Wording shown to users when the server's own message is missing or too
 * technical. The server's message wins when it has one — docs/08 specifies
 * human-readable messages — but a bare status should never reach the UI.
 */
const FALLBACK_MESSAGES: Record<number, string> = {
  400: "That request could not be understood. Please try again.",
  401: "Please sign in to continue.",
  403: "You do not have permission to do that.",
  404: "We could not find what you were looking for.",
  409: "That action conflicts with the current state. Refresh and try again.",
  422: "Please check the highlighted fields.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "Something went wrong on our end. Please try again.",
};

/** A sentence safe to put in a toast or an ErrorState. */
export function toUserMessage(error: unknown): string {
  if (isApiError(error)) {
    if (error.isTimeout) return "That took too long. Please try again.";
    if (error.isNetworkError)
      return "Cannot reach Grabit right now. Check your connection.";
    if (error.message) return error.message;
    return FALLBACK_MESSAGES[error.status] ?? FALLBACK_MESSAGES[500];
  }

  if (error instanceof Error && error.message) return error.message;
  return FALLBACK_MESSAGES[500];
}
