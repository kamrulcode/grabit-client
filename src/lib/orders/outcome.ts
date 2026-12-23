import { isApiError, toUserMessage } from "@/lib/api/errors";

/**
 * Express answers an unknown route with 404 "Route not found: …", which is not
 * the same as a record that does not exist.
 */
export function isMissingRoute(error: unknown): boolean {
  return (
    isApiError(error) &&
    error.status === 404 &&
    error.message.startsWith("Route not found")
  );
}

export type OrderFailure = "forbidden" | "missing" | "unavailable" | "error";

/** What a failed `GET /orders/:id` means for the page. */
export function orderFailure(error: unknown): OrderFailure {
  if (isMissingRoute(error)) return "unavailable";
  if (!isApiError(error)) return "error";
  if (error.status === 403) return "forbidden";
  // 422 is how the API answers a malformed id.
  if ([400, 404, 422].includes(error.status ?? 0)) return "missing";
  return "error";
}

/** Toast wording for a failed buyer action. `what` starts a sentence. */
export function actionErrorMessage(error: unknown, what: string): string {
  return isMissingRoute(error)
    ? `${what} isn't available yet.`
    : toUserMessage(error);
}
