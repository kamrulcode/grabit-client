/**
 * True when a value from the URL is safe to put into an API path: it cannot
 * add segments, a query string or a fragment.
 */
export function isSafePathSegment(value: string): boolean {
  return /^[A-Za-z0-9_-]{1,64}$/.test(value);
}
