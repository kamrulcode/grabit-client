import { isApiError } from "@/lib/api/errors";

export type Section<T> =
  | { status: "ok"; data: T }
  /** The API has no such route yet (404). */
  | { status: "unavailable" }
  | { status: "error" };

/**
 * Runs one dashboard request without letting it take the page down. Each
 * section renders its own outcome, so one failure never hides the rest.
 */
export async function loadSection<T>(
  request: () => Promise<T>,
): Promise<Section<T>> {
  try {
    return { status: "ok", data: await request() };
  } catch (error) {
    if (isApiError(error) && error.status === 404) {
      return { status: "unavailable" };
    }
    console.error("[grabit] dashboard request failed:", error);
    return { status: "error" };
  }
}
